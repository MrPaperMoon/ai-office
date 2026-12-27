# When the requirements omit a necessary step

In this exercise, a user opens a photo of a floor plan, marks a line segment, and wants to know its length in meters. Assume the photo was taken straight on, with no distortion. The plan has no dimensions marked on it.

## Clarification needed

**The requirements are incomplete.** The user can select the image and mark two points. The app can calculate the distance between them in pixels.

**The user journey stops at the conversion to meters.** The same 120-pixel segment could represent 2 m or 6 m. The image alone provides no way to choose between them.

**Question for the author.** How will the user or app obtain the scale of this particular plan? If the user supplies it, what known distance can they enter, and at which step?

Writing `Given that the scale is known` would hide the missing step. Decide how the user or app obtains the scale before discussing how to store it.

## After clarification

Suppose the author chooses to calibrate the image using an object of known width. Add calibration to the user journey before measurement. You can now verify the conversion with specific values.

- **Given** the user has marked an 80-pixel reference segment on the image and entered its length as 2 m.
- **When** the user selects a 120-pixel segment on the same plan.
- **Then** the app reports a length of 3 m.

When the user selects another photo, check whether they need to repeat the calibration. Do not reuse the scale across photos without an agreed rule.
