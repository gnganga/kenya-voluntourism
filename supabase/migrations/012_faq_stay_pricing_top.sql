-- Surface stay pricing policy in the top FAQ slot.

update public.faqs
set sort_order = sort_order + 1;

insert into public.faqs (question, answer_markdown, sort_order, published)
values (
  'How are daily fees calculated for my volunteer dates in Kenya?',
  $faq$
We price your **in-country stay** by **calendar days** you select when you apply:

- **First day** and **last day** of your stay are **USD 50 each** — they cover **airport transfers** and arrival/departure handling.
- **Every day in between** is **USD 30** — standard program / hosting days.

**Examples**

- **2 days** total: USD 50 + USD 50 = **USD 100**
- **7 days** total: USD 50 + (5 × USD 30) + USD 50 = **USD 250**

If your **arrival and departure are the same calendar day**, both transfer portions still apply (**USD 100** total for that day).

The **amount you pay at checkout** matches this schedule for the dates you choose. Any **remaining program balance** (if your listing has one) is confirmed after acceptance — see your program page and confirmation email.

Questions? Open **[FAQ](/faq)** or start **[Apply](/apply)** to see your dates and total before you pay.
$faq$,
  0,
  true
);
