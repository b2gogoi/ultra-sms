# UltraSms local Expo module

Android-only native bridge for the Ultra SMS app.

## Implemented in this milestone

- Check whether this package is the selected default SMS application.
- Launch the Android SMS role request UI.
- Query recent SMS provider rows after default-handler selection and READ_SMS grant.
- Send text and multipart SMS through SmsManager, then add a sent-provider row.
- Receive SMS_DELIVER broadcasts and persist incoming messages to the SMS provider.

## Not implemented yet

- MMS download, decode, compose and persistence.
- Delivery/read receipts and sent/delivery PendingIntents.
- Multi-SIM subscription selection.
- Full external RESPOND_VIA_MESSAGE handling.
- Contact resolution, thread aggregation, pagination and notifications.

SMS access is sensitive. Do not log message bodies or recipient addresses.
