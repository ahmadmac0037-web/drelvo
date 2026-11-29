/* ============================================================
   DRELVO — account backend config (public values only).

   When Drelvo's account backend (Supabase) goes live at launch,
   fill in the project's public URL and anon key here:

     window.DRELVO_AUTH = {
       url: "https://<project-ref>.supabase.co",
       anonKey: "<anon public key>"
     };

   Both values are PUBLIC client values by design — the anon key
   is safe to ship in a web page; row-level security in the
   backend is what protects account data. Never put a service
   key or any secret in this file.

   Empty (today) = accounts not switched on yet: the "Sign in
   with Google" buttons show the honest launch note instead of
   starting a flow that cannot finish.
   ============================================================ */
window.DRELVO_AUTH = { url: "", anonKey: "" };
