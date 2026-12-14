export type Article = {
    slug: string,
    title: string,
    topic: string,
    summary: string,
    image: string,
    alt: string,
    body: { heading: string, text: string }[],
}

export const pageSize = 15

export function articlesHref(page: number) {
    return page === 1 ? "/articles/" : `/articles/page/${page}/`
}

export const articles: Article[] = [
    {
        slug: "espresso-machine-by-touch",
        body: [
            {
                heading: "Finding the steam dial by feel",
                text: "Imagine adjusting the steam while watching milk rise in a pitcher. Your eyes are on the foam, so your fingers need to tell you which control you’ve found. A ridged dial feels different from the smooth switch beside it, even before you turn it.",
            },
            {
                heading: "What the thumb remembers",
                text: "The shape of the dial also suggests how to use it. A broad rim invites a slow turn with the fingertips. A raised marker gives the thumb a reference point, so returning to a familiar position takes less guesswork.",
            },
            {
                heading: "Testing the controls",
                text: "A simple design test starts with a cold machine. Ask someone to find the steam control, turn it and return it to its starting point. Watch where they pause. That hesitation often tells a designer more than a drawing can.",
            },
        ],
        topic: "Product design",
        title: "Designing an espresso machine by touch",
        summary: "A textured dial, the click of a switch and the angle of a handle all shape the way we make coffee. Here’s what those small details tell us about the design.",
        image: "/images/home-espresso-detail.webp",
        alt: "Espresso machine controls and portafilter",
    },
    {
        slug: "one-set-of-parts",
        body: [
            {
                heading: "Build a simple seesaw",
                text: "Start with a wooden strip, a small block and two matching pieces. Balance the strip across the block and place one piece at each end. You’ve made a seesaw with a movable pivot.",
            },
            {
                heading: "Move the pivot",
                text: "Slide the block toward one end. Before letting go, predict which end will fall. Now keep the block still and move just one of the weights until the strip balances again.",
            },
            {
                heading: "From seesaw to bridge",
                text: "Take a picture of the balanced arrangement, then use the same parts to build a bridge. Which piece makes the best support? Comparing the two designs gives each part a new role and gives the builder a reason to try another layout.",
            },
        ],
        topic: "Learning",
        title: "What can you build with one set of parts?",
        summary: "Turn a handful of wooden pieces into a lesson about balance and motion.",
        image: "/images/home-category-learning.webp",
        alt: "Wooden construction pieces in a learning kit",
    },
    {
        slug: "toy-crane-balance",
        body: [
            {
                heading: "Why the tower tips",
                text: "A toy crane can lift a block close to its tower and tip when the same block moves farther out. The weight hasn’t changed. The distance from the tower has.",
            },
            {
                heading: "How the counterweight helps",
                text: "The turning effect of a load depends on its weight and its horizontal distance from the pivot. Double that distance and the same block produces twice the turning effect. A counterweight on the opposite side pulls the other way.",
            },
            {
                heading: "Draw the turning points",
                text: "Try drawing the crane from the side. Mark the tower, the hook and the counterweight, then sketch a second hook position closer to the tower. The shorter line shows why pulling a load inward can help restore balance.",
            },
        ],
        topic: "Engineering",
        title: "How a toy crane keeps its balance",
        summary: "Move the load along the arm and see why the counterweight matters.",
        image: "/images/home-category-toys.webp",
        alt: "Wooden toy crane with a suspended load",
    },
    {
        slug: "desk-lamp-placement",
        body: [
            {
                heading: "Keep your hand out of the light",
                text: "Open a notebook where you normally work and write a line. If your hand casts a shadow over the next word, move the lamp to the other side. Right-handed writers can start with the lamp on the left, and left-handed writers on the right.",
            },
            {
                heading: "Check the screen for glare",
                text: "Next, look at the screen from your usual seat. A dark window on the display makes a reflected bulb easy to spot. Swing the shade sideways until the reflection disappears while the notebook stays lit.",
            },
            {
                heading: "Adjust the beam",
                text: "Finally, check the far edge of the desk. Raising the lamp spreads light across a wider area. Lowering it concentrates light on a smaller task. Pick the position that works for the objects you actually use.",
            },
        ],
        topic: "Workspace",
        title: "Finding the right spot for a desk lamp",
        summary: "A few small adjustments can keep shadows off the page and glare off the screen.",
        image: "/images/home-category-office.webp",
        alt: "Desk lamp beside a stack of notebooks",
    },
    {
        slug: "from-parts-to-prototype",
        topic: "Engineering",
        title: "What a first prototype can teach you",
        summary: "A quick model can reveal a problem that’s hard to spot in a drawing.",
        image: "/images/home-about-assembly.webp",
        alt: "An assembly of product components",
        body: [
            {
                heading: "Choose one question",
                text: "A first prototype works best when it answers one question. For a tabletop device, that question might be whether a person can reach the controls without bumping the object next to it.",
            },
            {
                heading: "Test a cardboard model",
                text: "Mark out the footprint in cardboard and put it on a real desk. Add paper circles for the controls. Ask someone to reach for each one while holding a cup in the other hand.",
            },
            {
                heading: "Follow the fingertips",
                text: "Mark the places where fingers collide with an edge. Moving a paper circle takes seconds. Repeat the test before spending time refining the finish or choosing materials.",
            },
        ],
    },
    {
        slug: "arranging-everyday-objects",
        topic: "Home",
        title: "Making room for everyday objects",
        summary: "How a little empty space can make a shelf easier to use.",
        image: "/images/home-category-home.webp",
        alt: "Ceramic vases and a leafy branch",
        body: [
            {
                heading: "Start with the busiest spot",
                text: "Choose the object you reach for most often and put it on an empty shelf. Pick it up and put it back a few times. Notice how much space your fingers need on either side.",
            },
            {
                heading: "Leave room for your hands",
                text: "Return the other objects one at a time, keeping that space clear. Taller pieces can sit behind shorter ones if you can still reach them without moving the whole row.",
            },
            {
                heading: "Watch what moves",
                text: "Try the arrangement for a few days. If something keeps ending up on the counter, give it an easier spot on the shelf.",
            },
        ],
    },
    {
        slug: "paper-bridge",
        topic: "Learning",
        title: "How much can a paper bridge hold?",
        summary: "Try the same span with a flat sheet and a folded one.",
        image: "/images/home-category-learning.webp",
        alt: "",
        body: [
            {
                heading: "Test a flat bridge",
                text: "Place two books a handspan apart. Lay a sheet across them and add coins one at a time until the paper bends.",
            },
            {
                heading: "Add folds and compare",
                text: "Fold the sheet lengthwise like an accordion. Set it across the same gap and repeat. The folds give the bridge depth, so the same amount of paper can resist more bending.",
            },
        ],
    },
    {
        slug: "dial-markings",
        topic: "Product design",
        title: "Why the marks on a dial matter",
        summary: "Small changes in spacing can make a setting easier to repeat.",
        image: "/images/home-espresso-detail.webp",
        alt: "",
        body: [
            {
                heading: "Count the marks",
                text: "Draw a dial with twelve identical marks. Cover it for a moment, then try to point to the seventh mark without counting.",
            },
            {
                heading: "Create visual landmarks",
                text: "Make every third mark longer and try again. A few visual landmarks break a long sequence into groups the eye can pick out quickly.",
            },
        ],
    },
    {
        slug: "desk-layout",
        topic: "Workspace",
        title: "A desk layout for switching tasks",
        summary: "Make space for writing without moving the whole workstation.",
        image: "/images/home-category-office.webp",
        alt: "",
        body: [
            {
                heading: "Reserve space for writing",
                text: "Trace the footprint of an open notebook on a sheet of paper. Keep that area clear for one working day.",
            },
            {
                heading: "Find a home for the keyboard",
                text: "Record what lands on it first. If the keyboard is always in the way, give it a parking spot under a monitor stand or just beyond the notebook.",
            },
        ],
    },
    {
        slug: "assembly-order",
        topic: "Engineering",
        title: "Which part goes in first?",
        summary: "An assembly sequence can change the shape of a design.",
        image: "/images/home-about-assembly.webp",
        alt: "",
        body: [
            {
                heading: "Check tool access",
                text: "Picture a screw hidden behind a cover. On a drawing the pieces fit together, but in the workshop the screwdriver needs room to turn.",
            },
            {
                heading: "Work backwards",
                text: "Sketch the assembly in reverse. Removing the cover first reveals which fasteners need to remain reachable when the product is complete.",
            },
        ],
    },
    {
        slug: "shelf-silhouettes",
        topic: "Home",
        title: "Styling a shelf with silhouettes",
        summary: "Look at the outlines before choosing colors.",
        image: "/images/home-category-home.webp",
        alt: "",
        body: [
            {
                heading: "Look for overlapping shapes",
                text: "Stand across the room and notice where the edges of neighboring objects overlap. Two similar shapes can read as one large block.",
            },
            {
                heading: "Change the viewing angle",
                text: "Slide the taller object sideways until a strip of wall appears between the outlines. Compare the arrangement from the doorway and from your usual seat.",
            },
        ],
    },
    {
        slug: "wheel-size",
        topic: "Learning",
        title: "One turn, two distances",
        summary: "Compare two wheels with a pencil mark and a strip of paper.",
        image: "/images/home-category-toys.webp",
        alt: "",
        body: [
            {
                heading: "Trace one revolution",
                text: "Mark a point on each wheel and roll it from the mark back to the mark. Draw a line on the paper where each rotation ends.",
            },
            {
                heading: "Compare the distances",
                text: "The larger wheel covers more ground. Measure both lines and compare their ratio with the ratio of the wheel diameters.",
            },
        ],
    },
    {
        slug: "handle-shapes",
        topic: "Product design",
        title: "What makes a handle easy to find?",
        summary: "A closer look at shape, contrast and the space around a grip.",
        image: "/images/home-category-espresso.webp",
        alt: "",
        body: [
            {
                heading: "Spot the grip",
                text: "Look at a machine from a few steps away. Notice which part you would reach for first and what makes it stand out.",
            },
            {
                heading: "Leave space for fingers",
                text: "A gap behind a handle signals where fingers belong. A contrasting finish can make that same gap easier to recognize in a busy kitchen.",
            },
        ],
    },
    {
        slug: "gears",
        topic: "Engineering",
        title: "Following motion through a gear train",
        summary: "Trace a single tooth to see how rotation changes direction.",
        image: "/images/home-category-learning.webp",
        alt: "",
        body: [
            {
                heading: "Watch two gears turn",
                text: "Mark one tooth on each of two meshing toy gears. Turn the first clockwise and watch the mark on the second move the other way.",
            },
            {
                heading: "Introduce a third gear",
                text: "Add a third gear. Its direction matches the first because the motion reverses again at the second contact point.",
            },
        ],
    },
    {
        slug: "lighting-materials",
        topic: "Workspace",
        title: "How surfaces change reflected light",
        summary: "Compare a glossy desk with a matte notebook under one lamp.",
        image: "/images/home-category-office.webp",
        alt: "",
        body: [
            {
                heading: "Compare two finishes",
                text: "Place a glossy folder beside a matte notebook. Move your head slightly while looking at the reflection of the lamp.",
            },
            {
                heading: "Follow the reflection",
                text: "The bright patch travels across the glossy surface. The matte cover scatters light over a wider range of angles, making the reflection less distinct.",
            },
        ],
    },
    {
        slug: "coffee-corner",
        topic: "Home",
        title: "Planning a small coffee corner",
        summary: "Use the order of your morning routine to arrange the counter.",
        image: "/images/home-category-espresso.webp",
        alt: "",
        body: [
            {
                heading: "Rehearse the routine",
                text: "Walk through making a cup with an empty mug. Notice where you set it down while reaching for coffee and where the used spoon goes.",
            },
            {
                heading: "Keep the landing spot clear",
                text: "Leave that landing spot open. Group the items you reach for together and keep a clear path to the sink for cleanup.",
            },
        ],
    },
]
