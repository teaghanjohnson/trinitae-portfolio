import NavBar from "../../components/NavBar";
import { projects } from "../page";

const project = projects.find((p) => p.route === "pixelparty-gta");

export default function PixelPartyGTA() {
  return (
    <>
      <NavBar />
      <div className="w-body">
        <p className="page-title">{project.title}</p>
        <p className="page-description">
          For Pixel Party GTA, I developed the brand identity and led its social
          media strategy, turning the brand into a more recognizable and
          engaging presence online. Through strategic content, branding, and
          consistent social media management, Pixel Party generated{" "}
          <strong>30,000+</strong>
          views and gained <strong>2,000+ followers</strong>, helping build
          stronger brand awareness and audience growth.
        </p>{" "}
        <div className="type-display">
          {project.types.map((type) => (
            <div key={type} className="type">
              {type}
            </div>
          ))}
        </div>
        <img
          className="card-img"
          src="/photos/Logos/PixelParty-Logo.png"
          alt="pixel party logo"
        />
        <p className="overview">Project Overview</p>
        <div className="role">
          <div>
            <strong>Client:</strong> <p>Pixel Party GTA</p>
          </div>

          <div>
            <strong>Industry:</strong> <p>Events & Entertainment</p>
          </div>

          <div>
            <strong>My Role:</strong>
            <p>Brand Strategist, Graphic Designer & Social Media Manager</p>
          </div>

          <div>
            <p>
              Developed the visual identity and overall brand direction for
              Pixel Party GTA, including branded marketing materials, social
              media content, promotional graphics, and campaign concepts.
              Managed the brand’s Instagram presence and created content
              designed to increase awareness, engagement, and bookings. Helped
              establish a cohesive visual language across digital touchpoints
              while supporting the brand’s growth strategy.
            </p>{" "}
          </div>
        </div>
      </div>
    </>
  );
}
