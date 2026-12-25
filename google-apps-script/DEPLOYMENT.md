# Google Apps Script backend deployment

1. Open the Apps Script project supplied by the owner.
2. Back up the existing Code.gs and verify the spreadsheet ID and sheet tab.
3. Replace Code.gs with the contents of this folder's Code.gs.
4. Save, then run no function manually that sends emails. Deploy > Manage deployments > Edit the Web App deployment > select New version > Deploy.
5. Keep execution as the script owner. The public endpoint accepts enquiry submissions only; it does not return spreadsheet rows.
6. Confirm the deployment URL matches the form action in index.html. If Google creates a new deployment URL, update the form action accordingly.
7. Submit a test enquiry using a test email and phone number. Verify the private sheet row and admin notification. Do not use real customer data for testing.
8. Check the email and Apps Script execution logs. Mail permissions may require owner authorisation.

The public landing page form uses POST so personal details are not placed in the URL query string. Apps Script doPost(e) reads the submitted form parameters.

The code writes columns A:N: timestamp, name, WhatsApp, city, interest, occupation, email, lead type, source, referral, message, status, admin notes and next follow-up. It does not yet provide an admin login/dashboard or a read API. Do not expose sheet data through a public doGet endpoint.

For a secure admin dashboard, add a separate authenticated backend (for example, Google Identity / Cloud Run or a properly protected Apps Script deployment with verified identity). Never put an admin password or privileged secret in public GitHub Pages JavaScript.
