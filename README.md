
# Marci Rae Beauty

Three-page website for the lash and brow salon in Mackworth, Derby. The site currently links to Marci's existing Fresha booking menu.

## Run locally

Requires Node.js 22 or later. Run `npm run dev` and open the local URL printed in the terminal. Run `npm run check` to verify the three pages, links and booking destination. No dependencies are required.

## Website photography

Place approved WebP photos in `assets/`. The build uses the slots below when the files are present.

| Filename | Placement |
| --- | --- |
| `marci-portrait.webp` | Home hero |
| `marci-sage-blazer.webp` | About portrait |
| `salon-exterior.webp` | Home salon section |
| `marci-rae-logo.webp` | Header |
| `one-to-one-training.webp` | About training section |
| `training-materials.webp` | About training section, course materials |
| `hands-on-treatment.webp` | First-visit section |
| `lash-lift.webp` | Treatment results |
| `brow-lamination.webp` | Treatment results |
| `lash-and-brow-package.webp` | Treatment results |

## Hosting and booking

Run `npm run build` and publish `dist`. Set the build-time `BOOKING_URL` to the public customer booking URL for the new booking instance when its setup and cutover are approved. Leave it unset to keep the Fresha link. The marketing site links to the booking system and does not store appointments, payments or consultation responses.

Configure the client on the existing booking platform. Use Europe/London, the treatment hours on the site and Friday to Sunday reserved for training by enquiry. Use Fresha's full verified menu for the service catalogue. Set a three-calendar-month booking window, a 12-hour general cutoff and no extra treatment buffers. Provide owner-controlled time blocks for lunch and time off. Compare available-slot ordering with the gap-reduction behaviour Marci uses in Fresha.

Set the single appointment deposit to £10 and the package deposit to 50%. Patch Test and Consultation (includes patch test) are free. Show the cash or bank transfer balance instructions, require an explicit acknowledgement of the booking policy and record its version with the booking. Configure self-service rescheduling with at least 48 hours' notice and check how the 30-day deposit transfer window is measured. Confirm the treatment of existing deposits on late cancellation or no-show before enabling collection or rebooking restrictions.

Configure patch-test requirements from the service catalogue. Confirm how prior tests are verified and how to handle the overlap between the 24-hour patch-test window and the 12-hour general booking cutoff. Rebuild the consultation form within the booking platform for Marci's approval, including the signature and corrected patch-test wording. Keep health responses in the booking platform's private storage.

Use private booking settings for the exact address, parking, arrival instructions and owner notification recipient. Check when the free appointments should receive directions. Verify what upcoming appointments and client records can be exported and reconciled before cutover. Test with sample records and Stripe test mode before switching the public link.
