import NavBar from "../../components/NavBar";
import { projects } from "../page";

const project = projects.find((p) => p.route === "pixelparty-gta");

export default function PixelPartyGTA() {
  return (
    <>
      <NavBar />
      <div className="w-body">
        <p className="page-title">{project.title}</p>
        <p className="page-description">{project.description}</p>{" "}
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
          <div className="">
            Client: <p>Pixel Party GTA</p>{" "}
          </div>

          <div>
            Industry: <p>Events & Entertainment</p>{" "}
          </div>
          <p></p>
          <div>
            My Role:{" "}
            <p>
              Brand Strategist, Graphic Designer & Social Media Manager
            </p>{" "}
          </div>

          <div>
            Role Description:{" "}
            <p>
              Developed the visual identity and overall brand direction for
              Pixel Party GTA, including branded marketing materials, social
              media content, promotional graphics, and campaign concepts.
              Managed the brand’s Instagram presence and created content
              designed to increase awareness, engagement, and bookings. Helped
              establish a cohesive visual language across digital touchpoints
              while supporting the brand’s growth strategy.{" "}
            </p>{" "}
          </div>
        </div>
      </div>
    </>
  );
}
