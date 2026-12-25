# Phase 2 — Business & Marketing Management

## Confirmed product direction
- Business model: products + business opportunity.
- Administration: one owner/admin account.
- Marketing channels: Facebook, WhatsApp, Instagram and YouTube.

## Available in this phase
- `campaign-studio.html`: create and edit promotional captions, add UTM campaign parameters and optional referral codes, copy content, and open supported sharing destinations.
- Public landing page remains at `index.html`.

## Planned admin dashboard
A secure admin dashboard should provide:
1. Overview: new enquiries, contacted leads, interested leads, converted customers and monthly totals.
2. Products: catalogue records, approved descriptions, prices, availability and product links.
3. Leads: name, contact, city, enquiry type, source, referral, message, status, notes and timestamps.
4. Team: member records, referral attribution, joining date and status.
5. Follow-up: next follow-up date, owner, notes and status changes.
6. Reports: monthly lead counts, source attribution, conversion rate and product enquiry trends.
7. Marketing: campaign links, content drafts and publication tracking.

## Security and backend decision
The public GitHub Pages site is static. It must not contain an admin password, service-account credential, API secret, private spreadsheet key or any other privileged credential. A client-side password gate is not secure and must not be treated as authentication.

The current enquiry form calls a Google Apps Script endpoint. The endpoint source code and deployment permissions have not been supplied for review. Before implementing CRM persistence or admin authentication, inspect and update that Apps Script backend to:
- validate and sanitise incoming fields server-side;
- write enquiries to a private Google Sheet;
- support a secure admin authentication/session mechanism (or use a properly configured identity provider);
- expose only authorised, minimal data to the admin interface;
- prevent unauthorised reads and writes, and apply rate limits / spam protection;
- support fields `leadType`, `source`, `referral`, `name`, `whatsapp`, `email`, `city`, `interest`, `occupation`, `message`, `status`, `notes`, `createdAt`, `nextFollowUp`.

Do not publish customer contact data or the private Sheet. Do not embed a shared secret in GitHub Pages source.

## Social media integration boundary
The campaign studio prepares captions and share URLs. It does not publish automatically or read platform analytics. Direct publishing requires each platform's supported API, an authorised app, account permissions and secure server-side token storage. Instagram and YouTube links open the official destinations for manual publishing.

## Launch verification
- Verify GitHub Pages deployment and test the campaign studio on mobile and desktop.
- Test campaign UTM and referral values end-to-end.
- Test enquiry submission and confirm actual rows in the private Sheet.
- Review privacy notice, retention period, access control and consent.
- Confirm approved product claims, prices, brand assets and direct-selling disclosures.
