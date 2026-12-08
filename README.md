# InvoiceMatch

InvoiceMatch explains how a procurement team can use purchase orders, warehouse receipts, and invoice lines to decide which payments need review. It compares integer units and integer USD cents. Its CLI handles custom order snapshots and the dashboard comes with repeatable examples.

~~~sh
node app.js
node --test
node cli.js example.json
~~~

Open http://127.0.0.1:8093. Begin with the partial receipt and zero price tolerance. Apply the additional delivery, then enter 150 basis points. Review the individual price and receipt exceptions and export the decision table.

## Matching policy

- Each SKU represents a single purchase order line in a replay. A receipt ID or invoice line ID repeats idempotently if its values agree. Conflicting receipts stop the run. Conflicting invoice records enter review.
- Ordered and physically received quantities independently cap the total approved units. A price exception leaves units available for later rows. A replay displays the original exception and treats its repeated copy as a duplicate.
- The input file is a snapshot, with every receipt treated as present before invoices are allocated in the supplied row order. A production approval system would additionally persist approval changes, lock while approving against shared inventory, and reconcile credits, tax, and currency.
- Maps provide expected linear runtime in the number of records. Basis-point comparisons multiply integers and use an inclusive boundary.
