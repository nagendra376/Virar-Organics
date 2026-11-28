# Benzene Corporation practical assignment

## A. Hostinger business email goes to spam

1. Check the domain's authoritative nameservers to see whether DNS is managed at GoDaddy, Hostinger, or elsewhere.
2. In Hostinger hPanel, get the domain's required mail records and verify the MX entries in the active DNS zone.
3. Publish one SPF record for the domain that authorizes Hostinger and any other services that legitimately send its mail.
4. Publish the DKIM records from hPanel and verify outgoing messages carry a valid signature for the domain.
5. Add DMARC in monitoring mode and review reports for SPF or DKIM alignment before tightening the policy.
6. Send test messages to Gmail and Outlook, inspect authentication results in the headers, and check bounces, sender reputation, and recent sending patterns if spam placement continues. [Hostinger Mail DNS setup](https://www.hostinger.com/support/8671319-set-up-a-domain-for-hostinger-email-manually/) · [Hostinger spam troubleshooting](https://www.hostinger.com/support/3423286-what-to-do-if-sending-emails-go-to-spam/)

## B. A 502 Bad Gateway appears during a sale

1. Reproduce the error from outside the server. Record the time, affected routes, and whether both the storefront and API are affected.
2. Check the gateway and application logs around that time. Note upstream connection failures, application crashes, and recent deployments.
3. Call the app's health endpoint directly from the gateway host or network. Check the process, listening port, and upstream configuration.
4. Check CPU, memory, disk, and database availability. Determine whether the service crashed, stopped responding under load, or lost a dependency.
5. If a release caused the incident, roll back. If a process crashed or capacity is exhausted, restore the process or add capacity based on the evidence.
6. Verify the storefront and checkout from outside the server, reconcile any payments or orders affected during the incident, and monitor errors after recovery.

## C. Unfinished work and improvements

1. The checkout race and signed webhook path passed on a disposable MongoDB replica set with a simulated gateway.
2. A payment from Razorpay TEST into the public deployment still needs to be verified with the checkout tab closed.
3. The public storefront and admin links and the five-minute recording still need to be prepared.
4. Refunds for late captures or cancelled paid orders currently require manual reconciliation in Razorpay.
5. With more time, I would automate the browser smoke checks for all three roles and the required reliability scenarios.
6. I would add alerts for failed webhook deliveries and a small reconciliation view for payments awaiting a refund.
