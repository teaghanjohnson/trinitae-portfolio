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
      </div>

      <img
        className="card-pic"
        src="/photos/Logos/PixelParty-Logo.png"
        alt="pixel party logo"
      />
      <p className="overview">Project Overview</p>
      <div className="role">
        <div>
          Client: <p></p>{" "}
        </div>

        <div>
          Industry: <p></p>{" "}
        </div>
        <p></p>
        <div>
          Timeline: <p></p>{" "}
        </div>

        <div>
          My Role: <p></p>{" "}
        </div>
      </div>

      <p className="page-description">
        Developed the brand identity and visual direction for Pixel Party GTA,
        including its aesthetic, messaging, and marketing strategy. Managed the
        brand's Instagram presence through strategic content creation,
        promotional campaigns, and audience engagement, contributing to 2,000+
        followers and 30K+ views.
      </p>
    </>
  );
}
