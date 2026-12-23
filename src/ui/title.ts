import "./title.css";

const label = document.createElement("div");
label.className = "move";
document.body.appendChild(label);

// A black copy with a fat stroke sits behind a clean white copy, so letters never cut into each other.
const edge = document.createElement("div");
edge.className = "edge";
label.appendChild(edge);
const face = document.createElement("div");
face.className = "face";
label.appendChild(face);

export function showTitle(name: string): void {
    edge.textContent = name;
    face.textContent = name;
    label.animate(
        [
            { transform: "translateY(0.6rem) scale(0.8, 0.7)", opacity: 0 },
            { transform: "translateY(-0.25rem) scale(1.04, 1.08)", opacity: 1, offset: 0.55 },
            { transform: "translateY(0) scale(1, 1)", opacity: 1 },
        ],
        { duration: 340, easing: "ease-out" },
    );
}
