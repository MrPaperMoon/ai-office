package samples

import mosaic.*

fun main() {
    mirrorStroke()
    protectedReflection()
}

fun mirrorStroke() {
    val strip = Strip(List(5) { Cell() })
    when (val result = paint(strip, 2, Color.BLUE)) {
        is Applied -> println(result.changed) // [2, 4]
        Blocked -> println("Choose another cell")
    }
}

fun protectedReflection() {
    val strip = Strip(List(5) { Cell(locked = it == 3) })
    if (paint(strip, 2, Color.BLUE) == Blocked) {
        println("Choose another cell")
        val next = paint(strip, 1, Color.BLUE)
        if (next is Applied) println(next.changed)
    }
}
