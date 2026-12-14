-- Adds your real social links + phone to the existing profile row. Safe to re-run.
update profile
set socials = '{
  "github": "https://github.com/Afeezbabatundeliasu",
  "linkedin": "https://www.linkedin.com/in/afeez-babatunde-liasu",
  "instagram": "https://www.instagram.com/babsdigitals/",
  "x": "",
  "phone": "+234 906 351 1305",
  "email": ""
}'::jsonb,
updated_at = now()
where id = 1;
