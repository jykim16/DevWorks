# Design doc template

**How to use this template:**

* When you create a Quip page for your document, in the **Title** field, state the name of the thing you plan to build. Is it a feature to add to an existing system? An app? An entirely new system in itself?

* Include a table of contents in the page for your document, so readers can scan it easily.
* Replace the placeholder headings and text in this template with your own content.
* Use the **Heading 2**-**Heading 4** paragraph formats to format headings.
* Use the **Normal** paragraph format for the rest of the text in the document.
* Use the **Bulleted List** and **Numbered List** buttons to format lists in the body of your document.
* Delete any remaining green-highlighted sections of the doc (like this one).

For examples of common Amazon document types, refer to the Example docs on the Writing Hub: [Document Repository](https://w.amazon.com/bin/view/WritingHub/Resources/Document_Repository/).

## 1  Executive summary/Purpose

Briefly state the purpose of your project. Identify the decision points for your reviewer. Keep the purpose statement concise, 2-3 sentences.

Here are some optional subsections you might want to include in this section.

### 1.1  Background

Describe the history that led up to your project or process. For example: was there a previous version that did some of what you're trying to accomplish now? Was there an event that made you realize you needed a new solution?

### 1.2 Problem statement

Share the context and data behind your topic and the problem you're trying to solve. Include information that supports your purpose. For example: Describe the problem you are trying to solve. What's working now, and what isn't?

### 1.3 Current situation/Current design

For example: What is the current functionality of the system? What improvements have been made previously? Did they work?

## 2  Proposal

This is the meat of your design document. Use this section to define your goal and ask for approval or other leadership decisions. Here are some things to consider:

* If you are asking for help in making a decision, state clearly what that decision is and what the options are.
* Make sure you state which option among alternatives you prefer.
* If there are related decisions that have already been made, include them or link to other relevant documents.
* Show customer data, or requirements based on data, to show the value of the project and enumerate the design goals.
* Define whether this is a one-way-door decision that needs to be made.

Here are some optional subsections you might want to include in this section.

### 2.1  Stakeholders

For example: who are your clients? Who are your customers? Who will do the work if your design and project are approved?

### 2.2  Supporting data

Use data to make your argument as specific as possible:

* Select the data: what, why, when, how much, who.
* Provide supporting evidence for what you think is happening.
* Point out any holes in your data – before someone else does.
* Demonstrate that you have assessed the risks. Point out any constraints that have directed your argument or project plan.
* Explain any assumptions you made in the absence of data.
* Mention alternatives and how you chose your recommendation. You'll describe alternatives in detail in the next section.
* Include requirements (and references to other documents, if they exist) such as:
    * Business requirements, to describe the desired outcomes from the perspective of the customer.
    * Technical requirements, to describe what the software should do, without getting into implementation.

Only include content that will help stakeholders make the main decision. If you are using specific data points from a larger data source, include the full source (such as an Excel report or a web link) in an appendix.

### 2.3 User stories

User stories can be a way to share customer data. They can also be a way to express requirements.

### 2.4 Architecture

Include a diagram of your proposed solution. Make sure you also describe each element or component of the diagram in text in this section, as well as how you expect the components to interact.
**Note:** You might also add relevant diagrams to the **Background** or **Current situation** sections of your design doc, to illustrate why you're proposing a change.

### 2.5 Alternatives

For your reviewers' benefit, include a table or list, or even multiple sections, comparing your recommended design to the alternatives. This proves that you've done your research into the best solution, by showing the reader how you got there. By presenting the alternative choices yourself, you also give the reviewer more insight into the decision you're asking them to make. Here are some things to consider for this section:

* What alternative approaches have you considered? You should show at least 3, if possible. That way, the reviewer isn't limited to choosing your plan, or just keeping the current situation.
* What are their pros and cons? Why is your proposed solution better than the alternatives? Don't just set up trivial or false options to pad your list of alternative scenarios.
* Have detailed criteria, and apply the same criteria to all alternative options. Make sure you're candid about the cons, and the costs, of your proposal.
* Why are you proposing a change? How will it improve the current situation? And will the new design address any weaknesses or trade-offs it might introduce?
* Is replacement a better choice than improving the existing system? Why or why not?
* What is the cost of doing nothing, or of not accepting this proposed new design?

## 3 Design details

Use this section to provide details on both the technical/functional requirements of your proposed design, and the additional, non-functional requirements.

### 3.1  Functional requirements

Functional considerations might include some or all of the following:

* Technical requirements for your solution.
* Data flows: what metrics are you tracking? Are there existing dashboards that provide this info? Will you need new ones?
* User interface: do you plan to change an existing UI, or create a new one?
* What are the dependencies of your new design or component? What existing services or designs will it need to work with?
* Is your design scalable? How so?
* What's the lifespan of your proposed solution? Is it intended to last forever, or for only a fixed period?
* Are you using a new technology, schema, or data storage solution? Why did you choose it?
* If you plan to use a technology new to you or your feature, have you talked with the team that owns it? Have you talked about its impact with your own team?

### 3.2  Non-functional requirements

You also want to consider aspects of your design that don't impact its technical functionality, but are important to users and customers. This may include:

* Scaling and hardware. Which compute options have you considered? Have you performed a finite resource analysis? How will the system react to resource exhaustion or scalability limits?
* Latency and performance. Have you considered caching and/or pre-computing?
* Availability, fault tolerance, and recovery.
    * Failure analysis--how does the failure of a component cascade into the rest of the components in the system?
    * Will you conduct any '“game day” or “fire drill” testing?
    * Will you conduct weblab or A/B testing?
    * Will you conduct canary, onebox, or request reply testing?
    * Can you roll back the system quickly into the last known good state?
* Security
    * Are you introducing or handling new data? If so, what data classification policy does it fall under?
    * Are you exposing new endpoints outside the firewall?
    * Does the system or change being designed introduce additional requirements, such as Anvil (re-)certification for CDO, or AppSec Review for AWS?
* Privacy
    * Is the design compliant with data retention and deletion regulations like GDPR or others? Are there specific localization or regionalization needs for the data your system is intended to hold? This can be costly, so it’s better to design for it early.
    * Do you need a separate data deletion mechanism? Without one, does the system violate any regulations? Does the system ensure and maintain customer trust?
* Testing
    * Can your proposal be tested at different levels of the [QA test pyramid](https://w.amazon.com/bin/view/QA_Handbook/QA_Process/Testing_Pyramid/)? For example: unit testing, integration testing, and end-to-end testing.
    * What about load testing?
* Efficiency and cost
    * What is the approximate infrastructure cost of the  proposal? For AWS, use [AWS Internal Rate (AIR)](https://w.amazon.com/bin/view/AWS_Infrastructure_Demand/SCARF/Dashboards/AIR_Rate/) to estimate the cost of your implementation. For SDO, use the latest [Infrastructure Market Rate (IMR) rate card](https://w.amazon.com/bin/view/IMR/#HRateCard).
* Localization and internationalization. For example:
    * Does your design support Unicode?
    * Will you need bi-directional language support?
    * Does your plan include translation time and resources?
    * Are you planning to use the latest [best practices and standard platforms](https://w.amazon.com/bin/view/I18N/)?
* Maintenance and operations. For example:
    * Will you need any new operational tools? It’s possible that a new design requires diagnostic tools not used before. If you do require new tools, will ops teams (or ops in general) also need training?
    * Visibility and measurability
        * Have you considered logging and metric issues?
        * What about log archival and querying?
        * What about log searching in real time?
    * Service management and oncall operations
        * How can oncalls diagnose issues with dependencies, latencies, or error rates?
    * Monitoring and alarming
    * Customer service operations
* Future plans. Do you intend to expand your design in the future, or is it a temporary solution?
* Release plans. What are your steps towards general availability, or GA? What gating functions do you need to establish? Do you need to allow for an incremental rollout based on cells, request rate, or general customer onboarding?

## **4** **Appendices**

You can include multiple appendices in your design doc, to offer supporting evidence or reference material that's directly relevant to your narrative. Make sure it supports your narrative and doesn't introduce new major arguments.

If you used specific data points in the section describing your approach, you can include the more complete data set as an appendix. Here are some other appendices/sections you might include.

### 4.1 Doc data/Change log

A simple table of version information conveys the status of your doc at a glance.

|Version	|Author	|Status	|Comments	|
|---	|---	|---	|---	|
|1. 0	|alias@	|Draft	|Updating the document for discussion and iteration	|
|	|	|	|	|
|	|	|	|	|
|	|	|	|	|
|	|	|	|	|

### 4.2 Tenets

1. [Tenet 1]
2. [Tenet 2]

If you're writing to an audience outside of your own team or function, it's useful to include your team's [tenets](https://w.amazon.com/index.php/Tenets). You might also create new tenets if you're proposing a new initiative or program. See [Tenets](https://w.amazon.com/index.php/Tenets) for more information about writing tenets.

### 4.3  FAQ

If you hear some common questions repeated while you're drafting the design doc, answer them here.

### 4.4  References/Other resources

Use this appendix to link to other documents that relate to or inform your design. For example, you might point to the technical specification for the current system, or a COE/action item that prompted the new proposal.

### 4. 5 Glossary

Use this appendix to define any terms and acronyms specific to your design.
