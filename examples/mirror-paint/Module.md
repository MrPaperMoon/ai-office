# Module mirror-paint

One stroke paints a cell and its mirror image. If either cell is locked, the entire stroke is blocked.

# Package mosaic

Create a [mosaic.Strip] of five cells and call [mosaic.paint] with a position from 1 to 5.
On success, use the new strip from [mosaic.Applied]. If the result is [mosaic.Blocked],
keep the original strip and ask the user to choose another cell.
