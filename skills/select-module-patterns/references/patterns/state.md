# State

[Back to behavioral patterns](behavioral.md)

A context delegates an event to its current state object. The response depends on that state and may lead to a transition to another state.

**Participants.** The player receives a button press. `Paused` and `Playing` select the next state based on the current mode.

The same player button starts or pauses playback depending on the current state. Each state defines how to respond to the button press.

**Benefit.** Each concrete state encapsulates its own transition rules. A sequence of events makes the transition easy to verify.

**Cost.** The number of types grows with the number of states. For two simple transitions, an enum and an explicit transition table suffice.

## Pseudocode

```text
Paused.press() → Playing
Playing.press() → Paused
Player.press(): state = state.press()
starting in Paused, press twice and print the state name
```

The expected output for each example is `paused`.

## Java

```java
class Demo {
    interface Mode { Mode press(); String label(); }
    static class Paused implements Mode {
        public Mode press() { return new Playing(); }
        public String label() { return "paused"; }
    }
    static class Playing implements Mode {
        public Mode press() { return new Paused(); }
        public String label() { return "playing"; }
    }
    static class Player {
        Mode mode = new Paused();
        void press() { mode = mode.press(); }
    }

    public static void main(String[] args) {
        Player p = new Player();
        p.press();
        p.press();
        System.out.println(p.mode.label());
    }
}
```

## Go

```go
package main

import "fmt"

type Mode interface {
	Press() Mode
	Label() string
}
type Paused struct{}
type Playing struct{}

func (Paused) Press() Mode    { return Playing{} }
func (Paused) Label() string  { return "paused" }
func (Playing) Press() Mode   { return Paused{} }
func (Playing) Label() string { return "playing" }

type Player struct{ mode Mode }

func (p *Player) Press() { p.mode = p.mode.Press() }

func main() {
	p := Player{Paused{}}
	p.Press()
	p.Press()
	fmt.Println(p.mode.Label())
}
```

## C++

```cpp
#include <iostream>
#include <memory>
#include <string>
using std::string;
using std::unique_ptr;
using std::make_unique;

struct Mode {
    virtual unique_ptr<Mode> press() const = 0;
    virtual string label() const = 0;
    virtual ~Mode() = default;
};
struct Paused : Mode {
    unique_ptr<Mode> press() const override;
    string label() const override { return "paused"; }
};
struct Playing : Mode {
    unique_ptr<Mode> press() const override { return make_unique<Paused>(); }
    string label() const override { return "playing"; }
};
unique_ptr<Mode> Paused::press() const { return make_unique<Playing>(); }
struct Player {
    unique_ptr<Mode> mode = make_unique<Paused>();
    void press() { mode = mode->press(); }
};

int main() {
    Player p;
    p.press();
    p.press();
    std::cout << p.mode->label() << '\n';
}
```

## Python

```python
class Paused:
    label = "paused"

    def press(self):
        return Playing()


class Playing:
    label = "playing"

    def press(self):
        return Paused()


class Player:
    def __init__(self):
        self.mode = Paused()

    def press(self):
        self.mode = self.mode.press()


player = Player()
player.press()
player.press()
print(player.mode.label)
```
