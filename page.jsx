"use client";
import { useEffect } from "react";
// The Step 4 admin tools now live inside the password-protected Manager Panel.
export default function Admin() { useEffect(() => { location.replace("/manager#vip"); }, []); return null; }
