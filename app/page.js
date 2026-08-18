import NavBar from "./components/NavBar";

export default function Home() {
  return (
    <>
      <NavBar />
      <div className="container">
        <div className="center-carousel carousel">
          <div id="logo3d" className="logo3d"></div>
        </div>
        <h4>Click the logo</h4>
      </div>
      <div id="spiral-layer"></div>
    </>
  );
}
