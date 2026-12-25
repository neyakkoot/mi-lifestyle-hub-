# Private Admin CRM — Setup

This is a separate private Google Apps Script web app. Do not paste these functions into the public lead-capture Apps Script project: both projects need their own deployment and access policy.

## Create the private admin app
1. Sign in to the Google account that owns the private Mi Lifestyle Leads spreadsheet.
2. Visit https://script.google.com/home/start and create a new standalone project named Mi Lifestyle Hub Admin.
3. Replace its Code.gs contents with this folder's Code.gs.
4. Click + beside Files, choose HTML, name it exactly Admin, and paste this folder's Admin.html.
5. Save both files.
6. Deploy > New deployment > Web app:
   - Execute as: User accessing the web app
   - Who has access: Anyone with Google account (or the narrowest option that includes only your admin account)
7. Authorise spreadsheet access as the authorised administrator account.
8. Open the web-app URL while signed in as Sathiyarajkkt@gmail.com. The server checks the active Google account against ADMIN_EMAIL_ALLOWLIST.
9. If Google does not return the active account email in this deployment context, access is denied by design. Do not weaken the allowlist or deploy as owner with public access; use a properly configured Google Cloud Identity/OAuth solution instead.

## Features
- Authenticated lead list and summary cards.
- Search and filter by status and source.
- Update status, admin notes and next follow-up date.
- No public read API and no admin credentials in GitHub Pages.

## Important
- Dashboard reads the தாள்1 tab and expects 14 columns.
- Public form deployment remains separate and continues accepting enquiries.
- Dashboard is served by Apps Script HTML Service, not a public GitHub Pages page.
- Test with an authorised account and a non-admin Google account before using real customer data.
