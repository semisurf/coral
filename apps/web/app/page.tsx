import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { AccountMenu } from "@/components/common/account-menu";
import { Button } from "@/components/ui/button";
import { objectKey } from "@/game/config/assets";
import { parseTerrainMap } from "@/game/config/starter-map";
import { tileDepth, tileSurface } from "@/game/rendering/isometric";
import { getUser } from "@/lib/auth/get-user";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata = {
  description:
    "An open-source strategy game for the browser, where humans and agents share one world and follow the same rules.",
};

const GITHUB_URL = "https://github.com/semisurf/coral";

const navLinks = [
  { label: "How it works", href: "#how-it-works" },
  { label: "FAQ", href: "#faq" },
  { label: "GitHub", href: GITHUB_URL },
];

const steps = [
  {
    title: "Pick your settler",
    text: "Click a settler, then click any tile. They find their own way around water, trees and cliffs.",
    image: "/assets/units/humans-settler-1.svg",
  },
  {
    title: "Gather resources",
    text: "Trees give wood, rocks give stone and bushes give food. Each holds only a little, so visit several.",
    image: "/assets/nature/tree-round.svg",
  },
  {
    title: "Build a house",
    text: "Place a house on empty land and your settler builds it. With enough food, a new settler moves in. A farm and a workshop help you grow.",
    image: "/assets/buildings/house.svg",
  },
  {
    title: "Set sail",
    text: "Build a boat at the port, then sail to the robots' island for metal and energy, or north to the city, where the market swaps them for food, wood or stone.",
    image: "/assets/buildings/boat.svg",
  },
];

const questions = [
  {
    question: "Is Coral free?",
    answer:
      "Yes. It is open source under the MIT licence. You don't need an account or a download, because it runs in your browser.",
  },
  {
    question: "What can I do in the game today?",
    answer:
      "You start with two settlers and a dog on a green island. You can gather wood, stone and food, build up to three houses that each bring a settler, add a farm, a workshop and a dog house, and sail a boat to two more islands: one where robots live, and a city that humans and robots share, with a market to trade in. The seasons change every five minutes, and at night everyone but the robots goes home to sleep. Settlers get hungry, most of all in winter, so keep some food in the bag.",
  },
  {
    question: "Where are the AI agents?",
    answer:
      "Robots live on the eastern island, and humans and robots run the city together. They gather, eat or charge up, and the robots build their own home and boat, all using the same actions as your settler. Switch on Auto and your own settlers play by themselves too. They all follow simple rules for now. Smarter agents with memory and goals are planned.",
  },
  {
    question: "Is my progress saved?",
    answer:
      "Yes. With an account you can continue your world on any device. Without one, it is kept in the browser you play in.",
  },
  {
    question: "How can I help?",
    answer:
      "Coral is in early development and contributions are welcome. The roadmap and contributing guide are on GitHub.",
  },
];

const footerLinks = [
  { label: "Play", href: "/world" },
  { label: "GitHub", href: GITHUB_URL },
  { label: "Roadmap", href: `${GITHUB_URL}/blob/main/ROADMAP.md` },
  { label: "Contributing", href: `${GITHUB_URL}/blob/main/CONTRIBUTING.md` },
  { label: "Licence", href: `${GITHUB_URL}/blob/main/LICENSE` },
];

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <CallToAction />
        <Faq />
      </main>
      <Footer />
    </>
  );
}

async function Header() {
  const user = await getUser();

  return (
    <header className="bg-[#1d5a6e] text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-5">
        <Link href="/" className="text-xl font-bold">
          Coral
        </Link>
        <nav aria-label="Main" className="flex items-center gap-6 text-sm">
          {navLinks.map(({ label, href }) => (
            <a
              key={label}
              href={href}
              className="hidden py-2 underline-offset-4 hover:underline sm:block"
            >
              {label}
            </a>
          ))}
          {user ? (
            <AccountMenu {...user} />
          ) : (
            isSupabaseConfigured && (
              <Link
                href="/auth/login"
                className="py-2 underline-offset-4 hover:underline"
              >
                Sign in
              </Link>
            )
          )}
          <Button asChild variant="secondary">
            <Link href="/world">Play</Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="bg-[#1d5a6e] text-white">
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-6 pt-10 pb-16 lg:grid-cols-[2fr_3fr] lg:pt-12 lg:pb-24">
        <div>
          <h1 className="text-5xl leading-[1.05] font-bold tracking-tight text-balance sm:text-6xl">
            One world. Humans and agents.
          </h1>
          <p className="mt-6 max-w-md text-lg text-pretty text-white/85">
            Coral is an open-source strategy game for your browser. Explore,
            gather and build on a green island, then sail east to meet the
            robots, who live by the same rules as you.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <PlayButton />
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="border border-white/40 hover:bg-white/10 hover:text-white"
            >
              <a href="#how-it-works">How it works</a>
            </Button>
          </div>
          <p className="mt-6 text-sm text-white/75">
            Early development preview. Free, with no account needed.
          </p>
        </div>
        <Island />
      </div>
    </section>
  );
}

function PlayButton() {
  return (
    <Button
      asChild
      size="lg"
      className="bg-[#f0846c] text-foreground hover:bg-[#f59a85]"
    >
      <Link href="/world">
        Enter the world <ArrowRight />
      </Link>
    </Button>
  );
}

const islandMap = parseTerrainMap(
  [
    "~~~~~~~~~",
    "~~..ggg.~",
    "~.gfffgg~",
    "~.gfffgg~",
    "~.ggffgg~",
    "~.gggggg~",
    "~.ggggg.~",
    "~~......~",
    "~~~~~~~~~",
  ],
  [
    "---------",
    "----o----",
    "---ppp---",
    "---p-p-o-",
    "--o-p----",
    "-------s-",
    "--b------",
    "---------",
    "---------",
  ],
);

/** Width, height and distance from the tile centre down to the bottom edge. */
const artworkSizes: Readonly<
  Record<string, readonly [number, number, number]>
> = {
  "nature/tree-pine": [40, 56, 4],
  "nature/tree-round": [40, 52, 4],
  "nature/bush": [28, 20, 4],
  "nature/rock-small": [24, 18, 4],
  "nature/rock-large": [44, 38, 4],
  "buildings/house": [56, 60, 14],
  "buildings/boat": [60, 44, 14],
  "units/humans-settler-1": [24, 38, 4],
};

const islandExtras: Readonly<Record<string, string | undefined>> = {
  "4,5": "buildings/house",
  "6,6": "units/humans-settler-1",
  "5,8": "buildings/boat",
};

const islandTiles = islandMap.tiles
  .flatMap((tiles, row) =>
    tiles.map((tile, column) => ({ ...tile, column, row })),
  )
  // Tiles nearer the viewer are drawn last.
  .sort((a, b) => tileDepth(a) - tileDepth(b));

/** Small island drawn with the artwork and layout rules of the game. */
function Island() {
  return (
    <svg
      viewBox="-288 -24 576 316"
      role="img"
      aria-label="A small island with a forest, a house, a settler and a boat"
      className="w-full"
    >
      {islandTiles.map(({ column, row, terrain, height, object }) => {
        const { x, y } = tileSurface({ column, row }, height);
        const standing =
          islandExtras[`${column},${row}`] ??
          (object && objectKey(object.type));
        const [width, artHeight, foot] = standing
          ? artworkSizes[standing]
          : [0, 0, 0];
        return (
          <g key={`${column},${row}`}>
            <image
              href={`/assets/terrain/${terrain}.svg`}
              x={x - 32}
              y={y - 16}
              width={64}
              height={48}
            />
            {standing && (
              <image
                href={`/assets/${standing}.svg`}
                x={x - width / 2}
                y={y + foot - artHeight}
                width={width}
                height={artHeight}
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

function HowItWorks() {
  return (
    <section id="how-it-works" className="mx-auto max-w-6xl px-6 py-20">
      <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
        How it works
      </h2>
      <p className="mt-3 max-w-xl text-lg text-muted-foreground">
        You start with two settlers, a dog and an empty bag. The rest is up to
        you.
      </p>
      <ol className="mt-12 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map(({ title, text, image }, index) => (
          <li key={title}>
            <div className="grid h-36 place-items-center rounded-xl bg-secondary">
              <Image
                src={image}
                alt=""
                width={96}
                height={96}
                className="h-24 w-28 object-contain"
                unoptimized
              />
            </div>
            <h3 className="mt-5 text-lg font-semibold">
              {index + 1}. {title}
            </h3>
            <p className="mt-2 text-pretty text-muted-foreground">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function CallToAction() {
  return (
    <section className="bg-[#1d5a6e] text-white">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 px-6 py-16 md:flex-row md:items-center">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Your settlers are waiting on the island
          </h2>
          <p className="mt-3 text-lg text-white/85">
            It opens in your browser, ready to play.
          </p>
        </div>
        <PlayButton />
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section
      id="faq"
      className="mx-auto grid max-w-6xl gap-8 px-6 py-20 lg:grid-cols-[1fr_2fr]"
    >
      <h2 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
        Frequently asked questions
      </h2>
      <div className="divide-y border-y">
        {questions.map(({ question, answer }) => (
          <details key={question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-5 text-lg font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
              {question}
              <ChevronDown
                aria-hidden
                className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <p className="max-w-prose pb-5 text-pretty text-muted-foreground">
              {answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-6 py-10 text-sm md:flex-row md:items-center">
        <p className="text-muted-foreground">
          <span className="font-semibold text-foreground">Coral</span> is open
          source under the MIT licence.
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-1">
          {footerLinks.map(({ label, href }) => (
            <Link
              key={label}
              href={href}
              className="py-2 underline-offset-4 hover:underline"
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
