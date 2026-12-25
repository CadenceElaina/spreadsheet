import "./App.css";
import ClickCounter from "./ClickCounter";
import Spreadsheet from "./Spreadsheet";
import Toolbar from "./components/Toolbar";

function App() {
  return (
    <>
      <div>
        <ClickCounter />
        <Toolbar />
        <Spreadsheet />
      </div>
    </>
  );
}

export default App;
