# Lab · Inspect washers before assembly

Fifty washers are waiting for assembly. A bright line crosses the flat face of washer 17 that the screw head will rest on. The drawing forbids visible scratches on this contact face. Can you release the washer?

Hold the washer still and move only the lamp. The bright band follows the light, but a fine line stays in the same place on the metal. Under magnification, you see a groove there. The inspector identifies a scratch and keeps washer 17 out of assembly.

For the next shift, she circles the area on the photo and writes: “Washer 17, contact face. Groove visible under magnification. Scratches are prohibited on this face. Part rejected.” Her colleague can compare a new mark with this example.

**45 minutes.** Download the workshop from the lesson. Extract all files into the same folder and open [interface.html](interface.html) in a browser. Select **English**. All five passes work offline. Keep this guide open alongside the station. A Python script lets you check the calculations afterwards.

The team now tests the station in a dry run. It replays photos of five washers from the pilot batch in order from P1 to P5. At P3 you will see washer 17 again, already rejected. The inspector keeps her paper record. The simulator imports no labels from it and shows one region, or patch, per pass.

Pixel position tells you where to look on the washer. The descriptor contains two numbers representing local appearance. You calculate distances between these vectors. Here the marks and vectors are supplied, and their positions are drawn.

The overlay highlights a patch that exceeds the threshold. On a real station, a network would supply a descriptor for each grid cell. When you accept a patch, its descriptor becomes a possible neighbour for a similar-looking region on another part, even at a different image position. A decision about the whole part also requires checking the other regions.

## 1. Plan the views

To initialise normal memory, the quality lead selects three washers that have been checked and found to meet the drawing. How many views will you obtain with four angles and two lighting conditions for each? Split the fifty parts into groups for initialisation, tuning and evaluation. On paper, draft one record for one of the views. Choose a part reference, physical ID, angle and lighting condition. You will then work with the observations supplied by the simulator.

**Possible solution.** The 24 views document three surfaces under different conditions. Use five other parts for P1 to P5, counting washer 17 just once, at P3. Then tune the thresholds on twelve separate parts whose status the quality team has established. Examine false alerts and, if defects are available, missed defects. Reserve the remaining thirty parts for an initial evaluation with the bank and thresholds frozen. Keep all views of each physical part together. Use a later batch to test for variation between batches.

## 2. Run the five passes

The 24 views in the acquisition plan are not supplied. The simulator starts after feature extraction and reference selection. Normal memory contains A = (0, 0) and B = (1, 0). Defect memory is empty.

For each pass, record the nearest normal example and its distance. If the station flags a patch, also record the nearest labelled example and its distance, if one exists. Explain the suggestion, then read the findings under **Inspect the part**. After your decision, find the entry for that pass in the log under **Station memory**. The station flags a Euclidean distance to normal above 0.60. For a flagged patch, it suggests the nearest defect label up to and including a distance of 0.50.

1. **P1 · Reflection.** Hide and show the overlay to inspect the mark. Washer P1 is held still. Moving only the lamp makes the bright spot disappear. Also read the result of inspecting the rim under magnification and the inspector’s conclusion before adding the patch to normal memory. For (2, 0), calculate the distances to A and B. Click **Accept as normal**.
2. **P2 · Another reflection.** For (2.1, 0), which example explains the lower score? The inspector checks this part from the pilot batch even though it has no alert. Its rim is intact. Click **Accept as normal**. P2 joins P1 among the normal references.
3. **P3 · Revisit washer 17.** The station raises an alert at a distance of 3.00 from normal. Defect memory is empty. Read the record for washer 17 quoted at the start of this lab. It gives the location and observation that justify its label: the fixed line on the contact face appears as a groove under magnification. Enter **scratch** and click **Save this label**. P3 becomes the first labelled example the station can retrieve.
4. **P4 · Second scratch.** The station retrieves the scratch on P3. Under magnification, P4 shows the same groove in its contact surface. Check which distance triggers the alert and which allows the station to suggest a name. Click **Confirm suggestion**. Find P3 and P4 in the list of stored examples.
5. **P5 · Possible burr.** P4 is now the closest labelled example. Compare its distance with the 0.50 threshold. To judge the raised edge, its height must be measured and compared with the limit on the drawing. Click **Leave for expert review**. Find the entry sending P5 for expert review in the log and compare the bank counts before and after the click. In your handover note, use the finding under **Inspect the part** to specify what to measure.

**Solution.** Distances are rounded after the decision. Counts are shown after each click.

| Pass | Normal neighbour and score | Closest labelled defect | Suggestion | Normal / defect counts |
| --- | --- | --- | --- | --- |
| P1 | B · 1.00 | none | unclassified | 3 / 0 |
| P2 | P1 · 0.10 | bank not queried | normal | 4 / 0 |
| P3 | A · 3.00 | none | unclassified | 4 / 1 |
| P4 | A · 3.00 | P3 · 0.10 | scratch | 4 / 2 |
| P5 | P2 · 3.55 | P4 · 3.90 | unclassified | 4 / 2 |

Distances compare two surface appearances. A value of 0.10 represents neither scratch width nor a probability. For P1, the distances to A and B are 2 and 1. The minimum is 1. For P4, √(0.1² + 3²) ≈ 3.002 triggers an alert while the distance to P3 is only 0.10. On P5 the score against normal triggers an alert. The distance of 3.90 to the closest labelled defect exceeds 0.50, so the station leaves the label open. Deferral is logged and preserves both banks for the next part.

At the end of the run, washer 17 is still rejected because of its scratch. Its example, saved at P3, was used at P4. Only P5 awaits expert review: the team needs to measure the height of the raised edge on that washer.

## 3. Repair an incorrect label

Click **Restart batch**. Check that the station returns to P1 with two normal references and an empty log. Repeat P1 and P2, but enter **stain** for P3. On P4, observe the incorrect suggestion. Under **Stored example to correct**, select P3, enter **scratch** in **Corrected label** and click **Correct stored label**. Finish as in the first run.

**Solution.** The suggestion on P4 changes from “stain” to “scratch”. P3 is still its neighbour at 0.10. The correction is logged and the example count stays the same. To override only the current part’s suggestion, the inspector can also enter a different label under **Observed defect name**.

## 4. Check with Python

Open a terminal in the extracted folder. With Python 3.8 or newer, run the two commands below. On Windows you can replace `python` with `py -3`, or use `python3` on macOS and Linux.

```text
python voisins.py --en
python voisins.py --en --correction
```

**Solution.** Each row gives the pass, normal neighbour and distance, labelled neighbour and distance, suggestion followed by decision, then the bank counts. Compare these with the table. The second run also shows the correction to P3 during inspection of P4. Each run starts again from A and B.

## 5. Advise the quality lead

**All the following values are fictional.** In a separate lot of 100 parts, inspected independently of the fifty-washer pilot batch, 8 are defective. Seven of the 10 alarms are correct. Suppose the 95th percentile of end-to-end delay is 110 ms for a 100 ms window. Calculate recall and precision. What should the team do before delegating sorting?

**Solution.** Recall is 7/8 = 87.5%. Precision is 7/10 = 70%. One defect was missed and three alarms were false. The 95th percentile exceeds the available window. Keep human review, examine the miss and time the full chain on the target machine from capture to actuation. After a finish change, prepare a new memory version, add verified normal appearances, then replay known defects and held-out normal parts before deciding whether to use it.

**Hand in** the five-pass record, the neighbour before and after correction, the deferred case and an autonomy decision supported by your calculations. Write a handover note for P3 with its location, the observation under magnification, the criterion and the decision. Identify one variation to check on another batch.

**Optional extension with images.** Use the authors’ implementation and one MVTec AD category. Fit memory on normal training images, tune thresholds on separate parts and reserve a final test. Use expert-labelled regions from a separate development batch to simulate human feedback. Compare the map, score and suggestions on other parts. [PatchCore implementation](https://github.com/amazon-science/patchcore-inspection) · [MVTec AD](https://www.mvtec.com/research-teaching/datasets/mvtec-ad)
