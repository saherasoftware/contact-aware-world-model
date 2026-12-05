
## Phase 1 — Dataset collection and analysis

### Step 1: Select the dataset

We selected the AgiBotWorld2026 HG-DAgger dataset from Hugging Face.

[View dataset on Hugging Face](https://huggingface.co/datasets/agibot-world/AgiBotWorld2026)

The selected robotic task ID is 12192.
The robotic task involves moving a coin toward the table edge, picking it up, adjusting it using both arms and inserting it into a piggy bank.

### Step 2: Download the dataset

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

### Step 3: Perform dataset auditing

Before training, We checked the dataset for missing values, invalid sensor values, frame continuity, timestamp gaps, intervention labels and video availability.

All ten episodes passed the reported frame continuity checks.

## Phase 2 — Data preprocessing

### Step 4: Identify the input features

We divided the robot observations into three categories.

| Modality | Description | Dimensions |
| --- | --- | ---: |
| Vision | Camera image features | 64 |
| Kinematics | Robot position, movement and joint information | 83 |
| Contact | 24 wrench and 14 joint effort dimensions | 38 |
| **Total** | **Multimodal input** | **185** |

### Step 5: Generate intervention labels

We created labels to identify whether a human intervention would occur within the next one second.

| Label | Meaning |
| --- | --- |
| 0 | No intervention onset within the next second |
| 1 | Intervention onset within the next second |
| −1 | Active intervention or insufficient future information |

The −1 labels were excluded from supervised classification training.

### Step 6: Split the dataset

We divided the data by complete episodes instead of randomly splitting individual frames. This reduces data leakage between training and testing.

| Dataset | Episodes | Frames | Eligible sequences |
| --- | --- | --- | --- |
| Training | 0–5 | 13,595 | 1,849 |
| Validation | 6–7 | 4,990 | 565 |
| Testing | 8–9 | 5,073 | 576 |
| Total | 10 | 23,658 | 2,990 |

We fitted the feature normalization and dimensionality reduction transformations using training data only.

## Phase 3 — Computer vision implementation

### Step 7: Extract video frames

We extracted the right-hand camera videos from all ten episodes.

The videos were converted into browser-compatible H.264 MP4 files while maintaining their original frame counts.

### Step 8: Extract visual features using ResNet-18

We used a pretrained ResNet-18 convolutional neural network to extract visual information from the robot camera frames.

```mermaid
flowchart LR
    A[Camera frames] --> B[ResNet-18]
    B --> C[512 features]
    C --> D[PCA]
    D --> E[64 visual features]
```

### Step 9: Combine multimodal features

We combined the visual features with robot kinematics and contact sensor features.
$$
64+83+38=185
$$
Each model input contains one second of observation history.
$$
30\times185
$$
This means the full multimodal model processes 30 time steps, each containing 185 features.

## Phase 4 — Deep learning model development

### Step 10: Train ten different models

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

### Step 11: Develop the proposed predictive world model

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

### Step 12: Define the loss function

We used a combined classification and future prediction loss.
$$
L_{\text{total}}=L_{\text{BCE}}+\lambda L_{\text{MSE}}
$$
Where:
- BCE measures intervention classification error.
- MSE measures future-feature prediction error.
- Lambda controls the importance of future prediction.
- The proposed M6 model uses lambda = 0.1.

### Step 13: Train the models in Google Colab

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

## Phase 5 — Model evaluation

### Step 14: Evaluate all ten models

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

### Step 15: Evaluate early intervention forecasting

The proposed M6 model achieved the following held-out results:

| Metric | Result |
| --- | ---: |
| Test-window recall | 94.88% |
| Eligible events detected | 22/22 |
| Mean warning lead time | 0.9045 s |
| False-positive rate | 46.81% |

There were 25 total intervention events in the test episodes, of which 22 satisfied the evaluation eligibility criteria.

### Step 16: Evaluate future prediction performance

We compared M6 with a persistence baseline, which assumes the current features remain unchanged in the future.

| Prediction horizon | M6 MSE | Persistence MSE |
| --- | --- | --- |
| 0.2 seconds | 2.4242 | 0.9846 |
| 0.5 seconds | 2.3994 | 2.2549 |
| 1.0 second | 2.4294 | 3.6628 |

At the one-second horizon, our proposed model reduced prediction error by 33.68%. It did not improve prediction error at the shorter horizons.

## Phase 6 — Research demonstration

### Step 17: Create three demonstration scenarios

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

