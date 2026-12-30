-- Apply after the original portfolio seed. Preserve later owner edits.
update public.folio_items as i set body=v.description from (values
('b409ba41-512a-4f73-baa4-9ceeebae2520'::uuid,'We compared ensemble methods with deep learning models for multi-class cyber-attack detection, with an emphasis on compact models and interpretable predictions.

Second author · Paper 1610 · Accepted for oral presentation.','A network alert is more useful when it identifies the kind of attack behind it. We compared ensemble and deep learning models on that multi-class task.

## Research question

Can a compact classifier distinguish several attack categories while giving an analyst a way to understand its predictions? The comparison considers model complexity and interpretability alongside classification performance.

## Conference record

Second author · Paper 1610 · Accepted for oral presentation at ICCIT 2026.'),
('b409ba41-512a-4f73-baa4-9ceeebae2521'::uuid,'Can regional demand and supply indicators tell us whether a national load-shedding event occurred? We studied this as a binary classification task.

Third author · Paper 2253 · Accepted for oral presentation.','We studied whether regional electricity indicators can identify days when load shedding occurred anywhere in Bangladesh.

## From regional signals to a national label

The inputs describe demand and supply below the national level. The output is a single yes-or-no decision for each day. This complements our regional severity study, which asks how serious an interruption was in a particular region.

## Conference record

Third author · Paper 2253 · Accepted for oral presentation at ICCIT 2026.'),
('b409ba41-512a-4f73-baa4-9ceeebae2522'::uuid,'Second author · This work explores whether sharing information between emotion classification and hate speech detection improves recognition of underrepresented classes in Bangla text.','A Bangla comment can express anger without attacking anyone. This manuscript explores whether emotion labels help a model distinguish the two.

## Approach

The proposed transformer framework learns hate speech detection and emotion classification together. The key question is whether sharing information helps the model recognize less frequent classes, which an overall accuracy score can obscure.

## Research status

Second author · Manuscript in preparation. The linked Bangla dataset is a source used in this research.'),
('b409ba41-512a-4f73-baa4-9ceeebae2523'::uuid,'I’m studying when correcting a degraded image helps an object detector and when the additional processing costs more time than it saves.','Image correction adds processing time before an object detector can run. I’m investigating which images benefit enough to justify that cost.

## Study design

The comparison starts with detection on an unmodified frame. The study asks how image quality should influence the choice of correction and evaluates that choice through both detection quality and processing time.

## Research status

Journal manuscript in preparation. The balance between accuracy and speed remains an open question.'),
('b409ba41-512a-4f73-baa4-9ceeebae2524'::uuid,'Our team explored few-shot classification of canine eye conditions using prototypes built from ResNet-18 image embeddings. We presented our poster at AIUB’s Interdisciplinary Research Poster Competition after selection among 30 teams from 156 submissions.','Our team explored how to classify canine eye conditions with only a few labeled images per class.

## How PawSight works

A ResNet-18 network represents each image as a vector. We grouped the example vectors by condition and used a representative vector, or prototype, for each class. A new image can then be compared with those prototypes.

## Poster presentation

Our team presented PawSight at AIUB’s 2026 Interdisciplinary Research Poster Competition. We were one of 30 teams selected from 156 submissions for the second round.'),
('b409ba41-512a-4f73-baa4-9ceeebae2525'::uuid,'I compared models for three severity classes across nine regional series. A voting ensemble reached 92.24% accuracy and 0.7766 macro-F1 on a random split. These scores measure classification on the sampled data, without establishing performance on future years.','I built a three-class model to distinguish levels of load-shedding severity across nine regional electricity series in Bangladesh.

## Model and interpretation

I engineered lagged supply indicators, rolling summaries and demand-to-generation ratios. I compared classifiers in scikit-learn and used SHAP to examine how individual inputs influenced the soft-voting ensemble.

## Evaluation

On a random split, the ensemble reached 92.24% accuracy and a macro-F1 of 0.7766. A chronological test would be needed to assess how well it generalizes to later years.'),
('b409ba41-512a-4f73-baa4-9ceeebae2526'::uuid,'I built user management workflows with Entity Framework Core and SQL Server while studying the MVC pattern.','I built a user management application to trace how a change made in a browser reaches a SQL Server database.

## Request flow

ASP.NET Core MVC separates the page a user sees from the controller that handles a request. I used models to represent user data and Entity Framework Core to persist changes in SQL Server.

## Engineering focus

The project gave me a way to follow a user record through the interface, application logic and database without embedding SQL in a page template.'),
('b409ba41-512a-4f73-baa4-9ceeebae2527'::uuid,'Two MVC coursework applications gave me practice with database operations, sessions, cookies, JSON and file uploads.','I built two PHP applications around a common question. How should a web application organize library records and student information?

## Application structure

Both exercises use model–view–controller organization to separate database operations from page rendering. The records differ between the two applications, but each requires a way to create, retrieve, update and remove information.

## Web techniques

Across the coursework I worked with sessions, cookies, JSON and file uploads, covering both information that persists between requests and files submitted through forms.'),
('b409ba41-512a-4f73-baa4-9ceeebae2528'::uuid,'A digital logic project using bitwise authentication, comparators and flip-flops to check PIN input.','This digital door lock checks a PIN using hardware logic. The design connects bitwise comparisons to a stored authentication state.

## Circuit design

Comparators check the input bits against the expected pattern. Flip-flops retain state across input steps, allowing the circuit to use earlier input when deciding whether the sequence matches.

## Learning focus

The project combines combinational logic for making comparisons with sequential logic for remembering the result.'),
('b409ba41-512a-4f73-baa4-9ceeebae2529'::uuid,'A group web development project for an online store, built as part of our Web Technologies coursework.','E-Store was a group Web Technologies project that brought separate pieces of an online storefront into one web application.

## Team scope

We used an online shop as the setting for our coursework. The design problem was to present product information consistently and connect the parts of the store that a visitor moves between.

## Project materials

The linked group repository contains the shared implementation. It documents the team’s work on the application.'),
('b409ba41-512a-4f73-baa4-9ceeebae2530'::uuid,'I modeled digital modulation and explored how noise changes the bit error rate across several modulation schemes.','I simulated digital communication links in MATLAB to study how noise changes the number of bits a receiver recovers correctly.

## Experiments

I worked with NRZ line coding and modulation schemes including ASK, PSK and QAM. The simulations pass a signal through a channel with additive white Gaussian noise and recover the transmitted bits.

## Evaluation

Comparing the original and recovered bit sequences gives the bit error rate. That measure makes it possible to compare signaling methods under the same noise conditions.'),
('b409ba41-512a-4f73-baa4-9ceeebae2531'::uuid,'I compared Naive Bayes, logistic regression and linear SVM baselines on two Bangla classification tasks.','I compared three classical classifiers for identifying hate speech and recognizing emotion in Bangla comments.

## Baseline models

The experiments use Naive Bayes, logistic regression and linear support vector machines. Each model addresses two distinct labeling questions about the same language.

## Research connection

These separate baselines provide a reference for my ongoing work on a shared transformer model. The later study asks whether learning both tasks together helps underrepresented classes.'),
('c309ba41-512a-4f73-baa4-9ceeebae2510'::uuid,'This portfolio combines a public research archive, an owner-only editor and a local résumé builder. PostgreSQL row-level security protects unpublished records.','I built this portfolio around a shared collection of research and project records. The same evidence also drives the résumé builder.

## Publishing workflow

The browser reads published records from Supabase. An authenticated editor manages content and attachments, while PostgreSQL row-level security restricts access to drafts. A separate demo keeps fictional changes in the browser.

## Application studio

The builder analyzes vacancy requirements, ranks relevant evidence and checks the draft for unsupported skills and publication status changes. It generates PDF, DOCX, XeLaTeX and plain text from a common document structure.'),
('c309ba41-512a-4f73-baa4-9ceeebae2511'::uuid,'A desktop application for tracking products, customers, stock levels, transactions and billing.','I built a C# desktop application to connect supermarket stock records with customer purchases and billing.

## Data model

The application tracks products, customers, available quantities and transactions in MySQL. A sale brings those records together by associating purchased items and quantities with a bill.

## Design focus

The challenge was to keep the product record, quantity on hand and transaction history consistent when a customer buys several items.'),
('c309ba41-512a-4f73-baa4-9ceeebae2512'::uuid,'A restaurant management application using object-oriented Java and relational storage.','I developed a Java application for organizing restaurant records with persistent storage in MySQL.

## Application design

I used object-oriented Java to represent the information the application works with. The database stores records across sessions so that closing the application does not discard them.

## Learning focus

This coursework connected two ways of representing the same information, as objects in a running Java program and as rows in a relational database.'),
('c309ba41-512a-4f73-baa4-9ceeebae2513'::uuid,'A bilingual management application with Bangla and English interfaces, user authentication, administration and MySQL records.','Mess Manager 2.0 provides Bangla and English interfaces for managing a shared household’s records.

## User experience

The web interface combines HTML, CSS and JavaScript. Both languages lead to the same underlying records, allowing users to work in their preferred language.

## Access and storage

The application includes sign-in and administration workflows backed by MySQL. The design separates how information appears on screen from how it is stored.'),
('c309ba41-512a-4f73-baa4-9ceeebae2514'::uuid,'A coursework application exploring model, view and controller responsibilities in ASP.NET Core.','I used a small ASP.NET Core application to understand how a browser request becomes a rendered page.

## MVC walkthrough

A controller handles the request, the model represents the information the page needs and the view renders it. Following that sequence made it easier to identify where a change belonged.

## Follow-up work

I used the same pattern in the user management project, which adds Entity Framework Core and SQL Server for persistent records.'),
('c309ba41-512a-4f73-baa4-9ceeebae2515'::uuid,'Built a product form with input validation, quantity-based totals and coupon handling.','I built an interactive product form that recalculates the total as a user changes quantities or applies a coupon.

## Interaction design

HTML defines the product and quantity fields, CSS organizes the form and JavaScript handles changes. The calculation combines the unit price and quantity before applying the coupon logic.

## Validation

The form checks inputs before calculating a total. This keeps invalid quantities from producing a misleading price.'),
('c309ba41-512a-4f73-baa4-9ceeebae2516'::uuid,'My earlier portfolio used reusable components, project filters and GitHub Pages deployment.','My earlier portfolio presented academic and software projects through reusable React components written in TypeScript.

## Browsing the collection

Project filters let visitors narrow the work by area. A shared component renders each entry, so adding a project does not require designing another page.

## Deployment

I published the site through GitHub Pages. Its project collection helped shape the database-backed portfolio and editor used on this site.'),
('c309ba41-512a-4f73-baa4-9ceeebae2517'::uuid,'A software engineering proposal for managing inventory records and stock movements.','This software engineering proposal describes how an inventory application could connect stock movements to current quantities.

## Proposed workflow

The design distinguishes a product record from the events that change its quantity. Receiving an item increases stock, while issuing it reduces stock. Keeping those events would make a balance easier to explain.

## Project status

Requirements and design proposal. The scope covers inventory records and stock movements.'),
('c309ba41-512a-4f73-baa4-9ceeebae2518'::uuid,'An academic graphics project exploring rendering and game interaction in C++ and OpenGL.','I used C++ and OpenGL to explore how a brick-breaking game responds to player input while the scene changes.

## Interaction

The graphics exercise connects the position of the paddle and the moving ball to what appears on screen. The player’s input changes the paddle position as the game runs.

## Graphics focus

The project brought together rendering, movement and input handling in one interactive scene.'),
('c309ba41-512a-4f73-baa4-9ceeebae2519'::uuid,'A computer graphics exercise composing an outdoor scene from geometric primitives.','I composed an outdoor scene in OpenGL using geometric primitives as the building blocks of the landscape.

## Drawing the scene

The exercise breaks a recognizable scene into simpler shapes. Vertex positions define their outlines, while color and drawing order separate foreground elements from the background.

## Graphics focus

Working with a fixed viewpoint let me concentrate on proportion, placement and overlap before introducing motion.'),
('c309ba41-512a-4f73-baa4-9ceeebae2520'::uuid,'Implemented counters and studied sequential logic and finite-state machine design.','I used Verilog to explore how digital circuits remember earlier inputs and change state on a clock signal.

## Counters and states

A counter provides a simple example of sequential behavior. Its next value depends on the current value. A finite-state machine extends the idea by choosing a transition based on both the current state and the input.

## Design focus

The exercises connect state diagrams and transition rules to hardware descriptions.'),
('c309ba41-512a-4f73-baa4-9ceeebae2521'::uuid,'Simulated VLANs, trunking, NAT and routing with RIP, OSPF and EIGRP.','I simulated switched and routed networks to follow how packets travel between devices on different subnets.

## Local networks

I configured VLANs to separate groups of hosts and trunk links to carry traffic for multiple VLANs. I also worked with address translation using NAT and PAT.

## Routing

I explored RIP, OSPF and EIGRP to see how routers learn routes and choose paths across a network.'),
('c309ba41-512a-4f73-baa4-9ceeebae2522'::uuid,'Used bit masks, shifts and conditional jumps to manipulate registers and process hexadecimal input.','I wrote 8086 assembly routines that read hexadecimal input and change individual bits in a register.

## Bit operations

I used masks to isolate flags and shifts to reposition bits. A device control register provided a concrete example of why changing one field should preserve the others.

## Control flow

Conditional jumps such as JE and JNE let the program branch on a comparison instead of processing every input in the same way.'),
('c309ba41-512a-4f73-baa4-9ceeebae2523'::uuid,'Explored BFS, DFS, A* and alpha-beta pruning, and applied a genetic algorithm to the five-queens problem.','I explored how search algorithms choose which possibilities to examine next, from graph traversal to placing five queens on a board.

## Search strategies

I worked with breadth-first search, depth-first search and A*. I also studied alpha-beta pruning to understand when a game search can skip a branch without changing its decision.

## Five queens

I applied a genetic algorithm to the placement problem. The objective is to find an arrangement in which no two queens attack each other.'),
('c309ba41-512a-4f73-baa4-9ceeebae2524'::uuid,'Solved longest common subsequence and knapsack problems using dynamic programming.','I implemented dynamic programming solutions for the longest common subsequence and knapsack problems.

## Sequence comparison

For two sequences, each subproblem asks how much of their prefixes can be matched in order. Reusing shorter prefix results avoids solving the same comparisons repeatedly.

## Resource allocation

For knapsack, the state tracks which items are available and how much capacity remains. Comparing the value of taking or leaving an item yields the best feasible selection.'),
('c309ba41-512a-4f73-baa4-9ceeebae2525'::uuid,'A proposed study of how image degradation affects the trade-off between detection quality and inference time.','This proposal asks how a surveillance system should process each frame before passing it to an unchanged object detector.

## Proposed experiment

A controller would estimate image degradation and choose whether to keep the frame, correct it, resize it or divide it into tiles. Holding the detector fixed would help isolate the effect of that choice.

## Evaluation plan

Compare detection quality and inference time against a fixed processing strategy. The central question is when additional computation is worthwhile.'),
('c309ba41-512a-4f73-baa4-9ceeebae2526'::uuid,'A proposed study of how sensor data can help distinguish system faults from attacks.','A faulty sensor and a deliberate disturbance can produce similar readings. This proposal asks how reliably a monitoring system could tell them apart.

## Research design

The study would compare labeled patterns in existing cyber-physical system data. The focus is the information available to a monitoring system when two different causes produce similar observations.

## Evaluation plan

Examine which faults are mistaken for attacks and which attacks are mistaken for faults. The two errors can call for very different responses.'),
('c309ba41-512a-4f73-baa4-9ceeebae2527'::uuid,'A related thesis proposal exploring the reliability of uncertainty-based review decisions.','This proposal examines when an automated fault classifier should defer a difficult case for human review.

## Research question

A classifier may make a confident mistake when a sensor pattern changes. The proposed study asks whether an uncertainty threshold still flags difficult cases under changing conditions.

## Evaluation plan

Compare the number of cases sent for review with the errors that remain among automatic decisions. This extends the fault–attack study from classification to escalation.'),
('f309ba41-512a-4f73-baa4-9ceeebae2511'::uuid,'I studied how supply-side constraints relate to the severity of load shedding across nine regions in Bangladesh. I used SHAP to examine which indicators contributed to each prediction.

First author and presenter · Paper 5090 · Presented on 2 November 2026 in Cox’s Bazar.','We studied how electricity supply constraints relate to the severity of load shedding across nine regions of Bangladesh.

## Method

I modeled three levels of severity using regional electricity indicators. SHAP helped explain which supply-side features contributed to a prediction and how those contributions differed across observations.

## Conference record

First author and presenter · Paper 5090 · Presented at the 12th IEEE International Conference on Sustainable Technology and Engineering in Cox’s Bazar on 2 November 2026.'),
('f309ba41-512a-4f73-baa4-9ceeebae2513'::uuid,'Md. Musfiqur Rahman and Md. Ramim Islam · 29 September 2026 · CC BY 4.0

I collected additional daily records from the Bangladesh Power Development Board (BPDB) Daily Generation Archive using Python, PyMuPDF and regular expressions, aligned dates, checked regional totals and integrated the records.

The release contains 2,428 observations and 45 columns, from 21 November 2019 to 3 August 2026.

DOI 10.17632/yp5y4thtfm.1
Full source attribution and reproduction details are documented in the published Mendeley Data record.','This open dataset brings together daily electricity demand, generation, load shedding and supply constraints in Bangladesh from 21 November 2019 to 3 August 2026.

## Building the time series

I collected additional daily records from the Bangladesh Power Development Board (BPDB) Daily Generation Archive. I used Python, PyMuPDF and regular expressions to extract values, standardize dates, check regional totals and integrate the records. Full source attribution and reproduction details are documented in the published Mendeley Data record.

## Using and citing the data

The release contains 2,428 observations and 45 variables. Check for missing dates before calculating time-based lags. Cite Md. Musfiqur Rahman and Md. Ramim Islam, Mendeley Data, version 1, 29 September 2026. DOI 10.17632/yp5y4thtfm.1 · CC BY 4.0.'),
('f309ba41-512a-4f73-baa4-9ceeebae2514'::uuid,'I built a Windows Forms desktop application with separate workflows for administrators, pharmacists and sellers. The system uses MySQL to manage inventory, sales and billing.','I developed a Windows Forms application that connects pharmacy inventory, sales and billing in one MySQL database.

## Three user roles

The desktop application provides separate workflows for administrators, pharmacists and sellers. Each role works with the records relevant to its part of a sale.

## Implementation

I used C# for the forms and application logic. MySQL keeps stock and transaction records available across sessions, linking the items sold to the bill.'),
('f309ba41-512a-4f73-baa4-9ceeebae2515'::uuid,'A connected plant monitoring project that uses an ESP8266 to send sensor readings to a Blynk dashboard.','I connected plant sensors to an ESP8266 so readings could be viewed remotely in a Blynk dashboard.

## From sensor to screen

The ESP8266 collects readings and sends them over Wi-Fi to Blynk. The dashboard gives the user a way to inspect conditions without standing beside the device.

## Engineering focus

This project connected embedded data collection, wireless communication and a user-facing monitoring interface.')
) as v(id,original,description) where i.id=v.id and i.body=v.original and i.published;

update public.folio_profile set intro='I study how machine learning can explain power shortages in Bangladesh. At AIUB, I also work on Bangla language processing, computer vision and database applications.',about='I’m a final-year Computer Science and Engineering student at American International University–Bangladesh. My first conference presentation grew out of a question about the electricity grid. Which supply constraints help explain why some regions experience more severe load shedding than others? I also build software in C# and SQL and study how models learn from limited examples. I’m interested in research and software engineering internships.' where id=1 and intro='I study machine learning at AIUB in Dhaka. My research asks how electricity supply constraints affect outages across Bangladesh. I also build software with C# and SQL.' and about='I’m a Computer Science and Engineering undergraduate at American International University–Bangladesh. My work combines explainable machine learning, Bangla language processing and computer vision. I’m interested in research and software engineering internships.';
