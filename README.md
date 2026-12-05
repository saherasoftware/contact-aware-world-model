# Contact-Aware Predictive World Models

### Early Human Intervention Forecasting in Robotic Manipulation

**North South University · CSE 553 — Computer Vision**

[![Live demo](https://img.shields.io/badge/Live-Dashboard-2563eb)](https://cse553.vercel.app/) [![Framework](https://img.shields.io/badge/Research-PyTorch-ee4c2c)](https://pytorch.org/) [![Dataset](https://img.shields.io/badge/Dataset-AgiBotWorld2026-64748b)](https://huggingface.co/datasets/agibot-world/AgiBotWorld2026)

## Executive summary

This academic research prototype investigates whether multimodal robot observations can forecast human intervention within one second. The implementation combines visual, kinematic and contact features, evaluates ten models, and presents saved predictions through a deployed research dashboard.

| Dataset frames | Episodes | Models | Best test AUROC | M6 mean warning lead |
| ---: | ---: | ---: | ---: | ---: |
| 23,658 | 10 | 10 | 91.46% (M2) | 0.9045 s |

> **Scope:** Offline research prototype; not a validated robotic safety system.

## Implementation roadmap

- [Phase 1 — Research problem identification](#phase-1--research-problem-identification)
- [Phase 2 — Dataset collection and analysis](#phase-2--dataset-collection-and-analysis)
- [Phase 3 — Data preprocessing](#phase-3--data-preprocessing)
- [Phase 4 — Computer vision implementation](#phase-4--computer-vision-implementation)
- [Phase 5 — Deep learning model development](#phase-5--deep-learning-model-development)
- [Phase 6 — Model evaluation](#phase-6--model-evaluation)
- [Phase 7 — Research demonstration](#phase-7--research-demonstration)
- [Phase 8 — Full-stack application development](#phase-8--full-stack-application-development)
- [Phase 9 — Challenges and solutions](#phase-9--challenges-and-solutions)
- [Phase 10 — Final research findings](#phase-10--final-research-findings)

---

## Phase 1 — Research problem identification

### Step 1: Define the problem

The main objective is to predict when a robot will require human intervention before the intervention occurs.

Traditional robotic monitoring systems may react after a problem occurs. Our research investigates whether camera images, robot movements and contact sensor information can provide an earlier warning.

Research question: Can a contact-aware predictive world model forecast human intervention within the next one second?

## Phase 2 — Dataset collection and analysis

### Step 2: Select the dataset

We selected the AgiBotWorld2026 HG-DAgger dataset from Hugging Face.

[View dataset on Hugging Face](https://huggingface.co/datasets/agibot-world/AgiBotWorld2026)

The selected robotic task ID is 12192.
The robotic task involves moving a coin toward the table edge, picking it up, adjusting it using both arms and inserting it into a piggy bank.

### Step 3: Download the dataset

We used Google Colab and Google Drive to download, extract and store the selected dataset.

| Dataset property | Value |
| --- | --- |
| Download size | 3.84 GB |
| Total episodes | 10 |
| Total frames | 23,658 |
| Frame rate | 30 FPS |
| Robot state dimensions | 216 |
| Action dimensions | 44 |
| Contact dimensions | 38 |
| Human intervention events | 111 |
| Robotic task types | 1 |

### Step 4: Perform dataset auditing

Before training, We checked the dataset for missing values, invalid sensor values, frame continuity, timestamp gaps, intervention labels and video availability.

All ten episodes passed the reported frame continuity checks.

## Phase 3 — Data preprocessing

### Step 5: Identify the input features

We divided the robot observations into three categories.

| Modality | Description | Dimensions |
| --- | --- | ---: |
| Vision | Camera image features | 64 |
| Kinematics | Robot position, movement and joint information | 83 |
| Contact | 24 wrench and 14 joint effort dimensions | 38 |
| **Total** | **Multimodal input** | **185** |

### Step 6: Generate intervention labels

We created labels to identify whether a human intervention would occur within the next one second.

| Label | Meaning |
| --- | --- |
| 0 | No intervention onset within the next second |
| 1 | Intervention onset within the next second |
| −1 | Active intervention or insufficient future information |

The −1 labels were excluded from supervised classification training.

### Step 7: Split the dataset

We divided the data by complete episodes instead of randomly splitting individual frames. This reduces data leakage between training and testing.

| Dataset | Episodes | Frames | Eligible sequences |
| --- | --- | --- | --- |
| Training | 0–5 | 13,595 | 1,849 |
| Validation | 6–7 | 4,990 | 565 |
| Testing | 8–9 | 5,073 | 576 |
| Total | 10 | 23,658 | 2,990 |

We fitted the feature normalization and dimensionality reduction transformations using training data only.

## Phase 4 — Computer vision implementation

### Step 8: Extract video frames

We extracted the right-hand camera videos from all ten episodes.

The videos were converted into browser-compatible H.264 MP4 files while maintaining their original frame counts.

### Step 9: Extract visual features using ResNet-18

We used a pretrained ResNet-18 convolutional neural network to extract visual information from the robot camera frames.

```mermaid
flowchart LR
    A[Camera frames] --> B[ResNet-18]
    B --> C[512 features]
    C --> D[PCA]
    D --> E[64 visual features]
```

### Step 10: Combine multimodal features

We combined the visual features with robot kinematics and contact sensor features.
$$
64+83+38=185
$$
Each model input contains one second of observation history.
$$
30\times185
$$
This means the full multimodal model processes 30 time steps, each containing 185 features.

## Phase 5 — Deep learning model development

### Step 11: Train ten different models

We developed ten models to understand the contribution of each input modality and the predictive world model.

| Model | Description | Input dimensions |
| --- | --- | --- |
| M0 | Kinematic baseline | 83 |
| M1 | Contact only | 38 |
| M2 | Kinematics + contact | 121 |
| M3 | Vision only | 64 |
| M4 | Vision + kinematics | 147 |
| M5 | Vision + kinematics + contact | 185 |
| M6 | Proposed predictive world model | 185 |
| M7 | Without future prediction loss | 185 |
| M8 | Without contact information | 147 |
| M9 | Reduced future prediction loss | 185 |

We used PyTorch and GRU neural networks to learn temporal relationships between consecutive robot observations.

### Step 12: Develop the proposed predictive world model

M6 is the main research contribution.
Proposed M6 architecture — 160,812 trainable parameters.

```mermaid
flowchart TD
    A[30 x 185 input] --> B[Feature encoder]
    B --> C[GRU temporal encoder]
    C --> D[Future dynamics]
    D --> E[Future feature encoder]
    E --> F[Risk prediction head]
    C --> F
    F --> G[Intervention risk score]
```

The model predicts future observational features at three time horizons:
- 0.2 seconds
- 0.5 seconds
- 1.0 second
The predicted future features and current latent state are combined to estimate intervention risk.

### Step 13: Define the loss function

We used a combined classification and future prediction loss.
$$
L_{\text{total}}=L_{\text{BCE}}+\lambda L_{\text{MSE}}
$$
Where:
- BCE measures intervention classification error.
- MSE measures future-feature prediction error.
- Lambda controls the importance of future prediction.
- The proposed M6 model uses lambda = 0.1.

### Step 14: Train the models in Google Colab

| Parameter | M6 configuration |
| --- | --- |
| Framework | PyTorch |
| Hidden dimensions | 64 |
| Optimizer | AdamW |
| Learning rate | 0.001 |
| Batch loss | Weighted BCE + future MSE |
| Maximum epochs | 30 |
| Early stopping patience | 5 |
| Random seed | 42 |
| Best validation epoch | 4 |

The trained model checkpoints and training histories were saved to Google Drive.

## Phase 6 — Model evaluation

### Step 15: Evaluate all ten models

We evaluated the models on held-out Episodes 8 and 9 using AUROC, AUPRC, accuracy, precision, recall and F1 score.

| Model | AUROC | Accuracy | F1 |
| --- | --- | --- | --- |
| M0 | 90.39% | 82.29% | 79.27% |
| M1 | 88.87% | 78.99% | 73.29% |
| M2 | 91.46% | 85.42% | 81.58% |
| M3 | 79.01% | 72.57% | 72.95% |
| M4 | 85.77% | 73.78% | 71.88% |
| M5 | 87.49% | 74.13% | 72.36% |
| M6 | 84.49% | 68.75% | 69.39% |
| M7 | 81.59% | 76.04% | 64.06% |
| M8 | 84.30% | 69.62% | 69.35% |
| M9 | 81.42% | 75.69% | 64.65% |

M2 achieved the best overall classification performance. M6 is our proposed predictive world model, but it did not outperform M2 in classification.

### Step 16: Evaluate early intervention forecasting

The proposed M6 model achieved the following held-out results:

| Metric | Result |
| --- | ---: |
| Test-window recall | 94.88% |
| Eligible events detected | 22/22 |
| Mean warning lead time | 0.9045 s |
| False-positive rate | 46.81% |

There were 25 total intervention events in the test episodes, of which 22 satisfied the evaluation eligibility criteria.

### Step 17: Evaluate future prediction performance

We compared M6 with a persistence baseline, which assumes the current features remain unchanged in the future.

| Prediction horizon | M6 MSE | Persistence MSE |
| --- | --- | --- |
| 0.2 seconds | 2.4242 | 0.9846 |
| 0.5 seconds | 2.3994 | 2.2549 |
| 1.0 second | 2.4294 | 3.6628 |

At the one-second horizon, our proposed model reduced prediction error by 33.68%. It did not improve prediction error at the shorter horizons.

## Phase 7 — Research demonstration

### Step 18: Create three demonstration scenarios

We selected three recorded frames from Episode 8 to demonstrate how the intervention forecasting system works.

| Scenario | Frame | Time | Saved risk score |
| --- | ---: | ---: | ---: |
| Normal operation | 29 | 0.967 s | 0.001099 |
| Early warning | 80 | 2.667 s | 0.001800 |
| Human intervention | 106 | 3.533 s | — |

The M6 decision threshold is approximately 0.001679.

The warning occurred 26 frames before the actual intervention.
$$
\text{Lead time}=\frac{106-80}{30}
$$
$$
=\boxed{0.867\text{ seconds}}
$$
This is a recorded example demonstrating the model's early-warning capability. The scores are not calibrated probabilities.

## Phase 8 — Full-stack application development

### Step 19: Export research results

We converted the research results into JSON files so that they could be displayed in a web application.

```text
research-data/
├── data/
│   ├── project_summary.json
│   ├── models.json
│   ├── videos.json
│   ├── test_results.json
│   ├── validation_results.json
│   ├── optimal_thresholds.json
│   ├── predictions_episode_8.json
│   ├── predictions_episode_9.json
│   └── intervention_events.json
└── assets/
    ├── charts/
    ├── demo/
    └── report.pdf
```

### Step 20: Upload videos to CloudHike

We uploaded all ten right-hand camera videos to CloudHike S3 Storage.

| Storage property | Value |
| --- | --- |
| Provider | CloudHike Pro |
| Storage type | S3 |
| Total videos | 10 |
| Total size | Approximately 116.58 MB |
| Video format | MP4 |
| Access method | Temporary signed URLs |
| Video seeking | HTTP partial-content requests |

All ten uploaded file sizes were verified against the local files.

### Step 21: Develop the Next.js application

We developed a complete research visualization platform using the following technologies.

| Technology | Purpose |
| --- | --- |
| Next.js 16 | Full-stack web framework |
| React | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS | Application styling |
| shadcn-style components | UI components |
| Recharts | Interactive charts |
| Lucide React | Icons |
| CloudHike S3 | Video storage |
| GitHub | Version control |
| Vercel | Production hosting |

### Step 22: Develop the research dashboard

The application contains ten major sections.

| Section | Function |
| --- | --- |
| Overview | Research summary and key results |
| Dashboard | Robot video and synchronized saved predictions |
| Episodes | All ten recorded robotic episodes |
| Models | Model definitions and performance |
| Dataset | Dataset audit and distribution |
| Experiments | Validation and test results |
| World model | Proposed model architecture |
| Demo | Three intervention scenarios |
| Report | Research report viewer |
| Team | Research team information |

### Step 23: Deploy the application

We uploaded the source code to GitHub and deployed the application on Vercel.

```mermaid
flowchart LR
    A[Colab research] --> B[JSON and charts]
    B --> C[Next.js dashboard]
    A --> D[CloudHike S3 videos]
    D --> C
    C --> E[GitHub]
    E --> F[Vercel]
```

## Phase 9 — Challenges and solutions

### Step 24: Solve implementation problems

During development, I faced several technical challenges.

| Problem | Solution |
| --- | --- |
| Google Colab GPU unavailable | Used CPU-compatible processing and training |
| Large dataset | Selected a manageable HG-DAgger subset |
| Contact information not directly labeled | Extracted wrench and effort features from robot state |
| Large visual feature dimensions | Applied PCA from 512 to 64 dimensions |
| Potential data leakage | Used episode-level splitting |
| Video compatibility | Converted videos to H.264 |
| Gradio connection failure | Developed a Next.js research dashboard |
| Tailwind build error | Updated Node.js and dependencies |
| GitHub permission error | Corrected repository authentication |
| Missing Vercel research data | Corrected Git exclusions and file-tracing configuration |

## Phase 10 — Final research findings

### Step 25: Summarize the contributions

The main contributions of this project are:
- Developed a multimodal human intervention forecasting pipeline.
- Combined computer vision, kinematics and contact information.
- Implemented and evaluated ten deep learning models.
- Developed an observational predictive world model.
- Conducted ablation experiments and held-out testing.
- Demonstrated approximately 0.9 seconds of average early-warning lead time for detected M6 events.
- Developed and deployed an interactive research visualization platform.

### Step 26: Explain the limitations

The research has several limitations that our teammates should understand.

| Limitation | Future improvement |
| --- | --- |
| Single robotic task | Evaluate multiple manipulation tasks |
| Only ten episodes | Increase dataset size |
| Two held-out test episodes | Expand independent testing |
| High M6 false-positive rate | Improve warning reliability |
| Single training seed | Repeat experiments across multiple seeds |
| Offline prediction replay | Implement and validate live inference |
| Observational world model | Investigate action-conditioned prediction |
| No cross-robot evaluation | Evaluate Mulligan and other datasets |

## Project resources

| Resource | Link |
| --- | --- |
| Live dashboard | [Vercel](https://cse553.vercel.app/) |
| Source code | [GitHub](https://github.com/saherasoftware/contact-aware-world-model) |
| Research notebook | [Google Colab](https://colab.research.google.com/drive/1LgKrP_2nId6q-Dt6L7HBOMCJiE_O0CRW) |
| Dataset | [Hugging Face](https://huggingface.co/datasets/agibot-world/AgiBotWorld2026) |

## Team briefing

First, I downloaded the AgiBotWorld2026 dataset and selected ten robotic manipulation episodes containing 23,658 frames.

Then, I audited and preprocessed the dataset, extracted camera features using ResNet-18, and combined them with robot kinematics and contact sensor information.

After that, We created intervention forecasting labels and divided the dataset into training, validation and testing episodes.

We developed ten deep learning models using PyTorch and GRU neural networks. Our proposed predictive world model forecasts future robot observations and uses them to estimate human intervention risk.

After training, We evaluated all ten models. M2 achieved the best AUROC of 91.46%, while our proposed M6 model achieved 94.88% recall and an average early-warning lead time of approximately 0.9 seconds for detected events.

Finally, I exported the research results, uploaded the robot videos to CloudHike, developed a Next.js research dashboard, uploaded the source code to GitHub and deployed the application on Vercel.

Our project demonstrates how artificial intelligence can anticipate human intervention during robotic manipulation using computer vision and contact-aware predictive modeling.

> **Contribution note:** Confirm individual team member contributions before faculty submission. Results are reported from the project records; this document does not constitute an independent rerun.
