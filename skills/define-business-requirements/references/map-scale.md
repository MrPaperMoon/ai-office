# Measuring a floor plan without a scale

A user opens a photo of a floor plan, marks two points, and wants the distance between them in meters. Assume the photo was taken straight on, with no distortion. The plan has no dimensions marked on it.

## Clarification needed

**The requirements are incomplete.** The user can select the image and mark two points. The app can calculate the distance between them in pixels.

**First blocked step.** To convert pixels to meters, the app needs a scale. The same 120 pixels could represent 2 m or 6 m. The image alone cannot distinguish the two.

**Question for the author.** How will the user or app obtain the scale of this particular plan? If the user supplies it, what known distance can they enter, and at which step?

Writing “Given that the scale is known” would hide the missing step. Decide how the user or app obtains the scale before discussing how to store it.

## After clarification

Suppose the author chooses to calibrate each image using an object of known width. Add the calibration step before measurement. The expected distance can now be checked with concrete values.

- **Given** the user marked an 80-pixel reference on the image and entered its length as 2 m.
- **When** the user selects a 120-pixel segment on the same plan.
- **Then** the result is 3 m.

When the image changes, check whether calibration needs to be repeated. Do not reuse the scale across photos without an agreed rule.
