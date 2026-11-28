-- Run AFTER schema_step6.sql.  (x3 task points for VIP already works: award_task_points multiplies by 3 while vip_until > now().)
alter table app_settings add column seller_contact text default '';
alter table members add column vip_warned_for timestamptz, add column vip_ended_for timestamptz;
create table vip_plans(id serial primary key, name_en text not null, name_ar text not null, price numeric(7,2) not null check (price>0), days int not null check (days between 1 and 3650), intro boolean not null default false, active boolean not null default true, sort int default 0);
insert into vip_plans(name_en,name_ar,price,days,intro,sort) values ('VIP Starter','VIP البداية',5,14,true,1),('VIP Monthly','VIP الشهري',10,30,false,2);
create table vip_orders(id bigserial primary key, member_id uuid not null references members on delete cascade, plan_id int references vip_plans, price numeric(7,2) not null, days int not null,
 status text not null default 'pending' check (status in ('pending','confirmed','rejected','canceled')), note text, created_at timestamptz default now(), confirmed_at timestamptz);
create unique index one_pending_vip on vip_orders(member_id) where status='pending';
alter table vip_plans enable row level security; alter table vip_orders enable row level security;
create policy "plans read" on vip_plans for select using (active);
create policy "own orders" on vip_orders for select using (member_id=auth.uid());

create function vip_status() returns json language plpgsql stable security definer set search_path=public as $$
declare u uuid:=_me(); m members; p vip_orders; begin
 select * into m from members where id=u; select * into p from vip_orders where member_id=u and status='pending';
 return json_build_object('until',m.vip_until,'active',coalesce(m.vip_until>now(),false),'used',exists(select 1 from vip_orders where member_id=u and status='confirmed'),
  'pending',case when p.id is null then null else json_build_object('id',p.id,'plan_id',p.plan_id,'price',p.price,'days',p.days) end); end $$;
create function request_vip(p_plan int) returns bigint language plpgsql security definer set search_path=public as $$
declare u uuid:=_me(); pl vip_plans; oid bigint; tm text; begin
 select * into pl from vip_plans where id=p_plan and active; if not found then raise exception 'plan not available'; end if;
 if exists(select 1 from vip_orders where member_id=u and status='pending') then raise exception 'you already have a pending request'; end if;
 if pl.intro and exists(select 1 from vip_orders where member_id=u and status='confirmed') then raise exception 'the first-time offer was already used'; end if;
 if coalesce((select seller_contact from app_settings),'')='' then raise exception 'the seller contact is not set yet'; end if;
 insert into vip_orders(member_id,plan_id,price,days) values(u,pl.id,pl.price,pl.days) returning id into oid;
 select tm_id into tm from members where id=u;
 insert into security_alerts(kind,detail) values('vip_order','New VIP request #'||oid||' from '||tm||': '||pl.name_en||' €'||pl.price||'. Confirm it in the Manager Panel (VIP tab) after the seller received payment.');
 return oid; end $$;
create function cancel_vip_request() returns void language sql security definer set search_path=public as $$ update vip_orders set status='canceled' where member_id=_me() and status='pending' $$;

-- internal + manager-only functions (manager ones need the service role, i.e. the password-protected Manager Panel)
create function _activate_vip(m uuid, d int) returns timestamptz language plpgsql security definer set search_path=public as $$
declare u timestamptz; begin
 update members set vip_until=greatest(coalesce(vip_until,now()),now())+make_interval(days=>d), vip_warned_for=null, vip_ended_for=null where id=m returning vip_until into u;
 perform _notify(m,'VIP is active until '||to_char(u,'YYYY-MM-DD')||'. Enjoy x3 points!','تم تفعيل VIP حتى '||to_char(u,'YYYY-MM-DD')||'. استمتع بنقاط x3!'); return u; end $$;
create function confirm_vip_order(p_id bigint) returns void language plpgsql security definer set search_path=public as $$
declare vm uuid; vd int; begin perform _manager();
 update vip_orders set status='confirmed', confirmed_at=now() where id=p_id and status='pending' returning member_id, days into vm, vd;
 if not found then raise exception 'order is not pending'; end if; perform _activate_vip(vm,vd); end $$;
create function reject_vip_order(p_id bigint) returns void language plpgsql security definer set search_path=public as $$
declare vm uuid; begin perform _manager();
 update vip_orders set status='rejected' where id=p_id and status='pending' returning member_id into vm; if not found then raise exception 'order is not pending'; end if;
 perform _notify(vm,'Your VIP request was not confirmed. Please contact the seller.','لم يتم تأكيد طلب VIP. يرجى التواصل مع البائع.'); end $$;
create function grant_vip(p_tm_id text, p_plan int) returns void language plpgsql security definer set search_path=public as $$
declare m uuid; pl vip_plans; begin perform _manager();
 select id into m from members where tm_id=upper(trim(p_tm_id)); if m is null then raise exception 'member not found'; end if;
 select * into pl from vip_plans where id=p_plan; if not found then raise exception 'plan not found'; end if;
 insert into vip_orders(member_id,plan_id,price,days,status,note,confirmed_at) values(m,pl.id,pl.price,pl.days,'confirmed','manual grant',now());
 perform _activate_vip(m,pl.days); end $$;
create function cancel_vip(p_member uuid) returns void language plpgsql security definer set search_path=public as $$
begin perform _manager();
 update members set vip_until=now(), vip_ended_for=now() where id=p_member and vip_until>now(); if not found then raise exception 'member has no active VIP'; end if;
 perform _notify(p_member,'Your VIP has ended. You are back to the Free section.','انتهى اشتراك VIP. عدت إلى القسم المجاني.'); end $$;

-- expiry notifications: 7 days before the end, and when it ends (the member then falls back to Free automatically, because every check uses vip_until > now()).
create function _vip_notify(m uuid) returns void language plpgsql security definer set search_path=public as $$
declare r members; begin select * into r from members where id=m; if r.vip_until is null then return; end if;
 if r.vip_until>now() and r.vip_until<=now()+interval '7 days' and r.vip_warned_for is distinct from r.vip_until then
  update members set vip_warned_for=vip_until where id=m;
  perform _notify(m,'Your VIP subscription will end soon ('||to_char(r.vip_until,'YYYY-MM-DD')||'). Renew to keep x3 points.','سينتهي اشتراك VIP قريباً ('||to_char(r.vip_until,'YYYY-MM-DD')||'). جدّد للحفاظ على نقاط x3.');
 elsif r.vip_until<=now() and r.vip_ended_for is distinct from r.vip_until then
  update members set vip_ended_for=vip_until where id=m;
  perform _notify(m,'Your VIP has ended. You are back to the Free section. Renew any time.','انتهى اشتراك VIP. عدت إلى القسم المجاني. يمكنك التجديد في أي وقت.');
 end if; end $$;
create function vip_check_me() returns void language plpgsql security definer set search_path=public as $$ begin perform _vip_notify(_me()); end $$;
create function vip_expiry_job() returns void language plpgsql security definer set search_path=public as $$
declare r record; begin for r in select id from members where vip_until is not null and vip_until<=now()+interval '7 days' and (vip_warned_for is distinct from vip_until or vip_ended_for is distinct from vip_until) loop perform _vip_notify(r.id); end loop; end $$;
revoke execute on function _activate_vip(uuid,int), _vip_notify(uuid), vip_expiry_job(), confirm_vip_order(bigint), reject_vip_order(bigint), grant_vip(text,int), cancel_vip(uuid) from public, anon, authenticated;
-- Optional hourly job so reminders go out even if the member does not open the app:
-- select cron.schedule('vip-expiry','0 * * * *', $$ select vip_expiry_job() $$);
