import Link from "next/link";
import NavBar from "../components/NavBar";

export const projects = [
  {
    route: "pixelparty-gta",
    logo: "/photos/Logos/PixelParty-Logo.png",
    title: "PixelParty GTA",
    description:
      "Pixel Party is a modern photo booth service that creates interactive, high-quality experiences for events. Designed to be seamless and shareable, it helps turn moments into lasting memories. ",
    types: [
      "Branding",
      "Logo Design",
      "Creative Direction",
      "Social Media Marketing",
    ],
  },
  {
    route: "mova",
    logo: "/photos/Logos/Mova-Logo.png",
    title: "Mova",
    description:
      "MOVA is a conceptual fitness and wellness app designed to make staying active more motivating through movement-based rewards. ",
    types: ["Branding", "Logo Design", "Graphic Design"],
  },
  {
    route: "crustera",
    logo: "/photos/Logos/Crustera-Logo.png",
    title: "Crustera",
    description:
      "Crustera is a modern pizza brand built around bold flavor, craftsmanship, and the energy of a new era in dining. ",
    types: ["Branding", "Logo Design", "Concept Campaigns"],
  },
  {
    route: "tsrc",
    title: "TSRC",
    description:
      "Set in the Heinz creator kitchen, I designed and curated the set for a TRSC e-learning module on workplace safety and discrimination in the food industry.",
    types: ["Branding", "Creative Direction", "Graphic Design"],
  },
  {
    route: "perils-of-ontario",
    logo: "/photos/Logos/POO-Logo.png",
    title: "Perils of Ontario",
    description:
      "Perils of Otranto is a gritty thriller that weaves together mystery, illusion, and family trauma. ",
    types: ["Creative Direction", "Graphic Design"],
  },
  {
    route: "coca-cola-campaign",
    title: "Coca-Cola Campaign",
    description: "DESCRIPTION",
    types: ["Branding", "Graphic Design", "Concept Campaigns"],
  },
  {
    route: "xvia",
    title: "XVIA",
    description: "DESCRIPTION",
    types: ["Branding", "Logo Design", "Creative Direction"],
  },
  {
    route: "berrae",
    title: "Berrae",
    description: "DESCRIPTION",
    types: ["Branding", "Logo Design", "Graphic Design"],
  },
  {
    route: "the-tax-advantage",
    title: "The Tax Advantage",
    description: "DESCRIPTION",
    types: ["Social Media Marketing", "Creative Direction"],
  },
  {
    route: "sanctuary-of-self",
    title: "Sanctuary of Self",
    description: "DESCRIPTION",
    types: ["Social Media Marketing", "Creative Direction"],
  },
  {
    route: "phillyzoo-suites",
    title: "PhillyZoo Suites",
    description: "DESCRIPTION",
    types: ["Social Media Marketing", "Creative Direction"],
  },
  {
    route: "poster-collection",
    title: "Poster Collection",
    description: "Collection of Posters I've done",
    types: ["Graphic Design", "Concept Campaigns"],
  },
  {
    route: "logofolio",
    title: "Logofolio",
    description: "Collection of Logo's I've done",
    types: ["Graphic Design"],
  },
];

export function WorkCard({ route, logo, title, description, types }) {
  return (
    <Link href={`/works/${route}`} className="work-card">
      <img className="card-pic" src={logo}></img>
      <p className="card-title">{title}</p>
      <p className="card-desc">{description}</p>
      <div className="type-container">
        {types.map((type) => (
          <div key={type} className="type">
            {type}
          </div>
        ))}
      </div>
    </Link>
  );
}

export default function Works() {
  return (
    <>
      <div className="w-body">
        <NavBar />
        <p className="works-title">Works</p>
        <p className="works-description">
          A collection of work across branding, social media, and visual
          storytelling.
        </p>

        <div className="buttons">
          <button className="all-btn">All</button>
          <button className="branding-btn">Branding</button>
          <button className="logo-btn">Logo Design</button>
          <button className="social-btn">Social Media Marketing</button>
          <button className="creative-btn">Creative Direction</button>
          <button className="graphic-btn">Graphic Design</button>
          <button className="concept-btn">Concept Campaigns</button>
        </div>

        <div className="works-grid">
          {projects.map((project) => (
            <WorkCard key={project.title} {...project} />
          ))}
        </div>
        <div className="contact">
          <div>Ready to design something amazing?</div>
          <div>I'd love to connect with you</div>
          <div></div>
          <div className="email-container">
            <p>Email</p>
            <p>Icon</p>
            <p>(Trinitae's Email)</p>
          </div>
          <div className="linked-container">
            <p>LinkedIn</p>
            <p>Icon</p>
            <p>(Trinitae's Email)</p>
          </div>
        </div>
      </div>
    </>
  );
}
