# When the request omits a required step

In this exercise, a user opens a photo of a floor plan, marks a line segment, and wants to know its length in meters. The exercise guarantees a straight, undistorted photo. The plan has no labeled dimensions.

## Return for clarification

**The requirements are incomplete.** The user can select the image and mark two points. The distance between them is known in pixels.

**The journey stops at the conversion to meters.** The same 120-pixel line could represent 2 m or 6 m. The image alone cannot tell us which is correct.

**Question for the author.** How will the user or app obtain the scale of this particular plan? If the user supplies it, what known distance can they enter, and at which step?

Writing “Given that the scale is known” would hide the missing action. How to store the scale can wait until the user journey is clear.

## After clarification

Suppose the author chooses to calibrate the scale using the width of a familiar object with a known size. Add that step to the journey before the measurement. Now you can check the result with specific numbers.

- **Given** the user marked an 80-pixel reference on the image and entered its length as 2 m.
- **When** the user selects a 120-pixel segment on the same plan.
- **Then** the result is 3 m.

When the image changes, check whether calibration needs to be repeated. Do not reuse the scale across photos without an agreed rule.
