import NavBar from "../../components/NavBar";
import { projects } from "../page";

const project = projects.find((p) => p.route === "coca-cola-campaign");

export default function CocaColaCampaign() {
  return (
    <>
      <NavBar />
      <div className="w-body">
        <p className="works-title">{project.title}</p>
        <p className="works-description">{project.description}</p>

        <p>Add the full case study write-up for this project here.</p>

        <div className="type-container">
          {project.types.map((type) => (
            <div key={type} className="type">
              {type}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
