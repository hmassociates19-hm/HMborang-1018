import { Route, Switch } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";
import HomePage from "./pages/index";
import BorangPage from "./pages/borang";
import PratontonPage from "./pages/pratonton";
import RekodPage from "./pages/rekod";
import BorangButirPage from "./pages/borang-butir";
import PratontonButirPage from "./pages/pratonton-butir";
import RekodButirPage from "./pages/rekod-butir";
import BorangMs2Page from "./pages/borang-ms2";
import PratontonMs2Page from "./pages/pratonton-ms2";
import RekodMs2Page from "./pages/rekod-ms2";
import BorangAdlitemPage from "./pages/borang-adlitem";
import PratontonAdlitemPage from "./pages/pratonton-adlitem";
import RekodAdlitemPage from "./pages/rekod-adlitem";
import "./styles.css";

function App() {
  return (
    <Provider>
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/borang" component={BorangPage} />
        <Route path="/pratonton/:id" component={PratontonPage} />
        <Route path="/rekod" component={RekodPage} />
        <Route path="/borang-butir" component={BorangButirPage} />
        <Route path="/pratonton-butir/:id" component={PratontonButirPage} />
        <Route path="/rekod-butir" component={RekodButirPage} />
        <Route path="/borang-ms2" component={BorangMs2Page} />
        <Route path="/pratonton-ms2/:id" component={PratontonMs2Page} />
        <Route path="/rekod-ms2" component={RekodMs2Page} />
        <Route path="/borang-adlitem" component={BorangAdlitemPage} />
        <Route path="/pratonton-adlitem/:id" component={PratontonAdlitemPage} />
        <Route path="/rekod-adlitem" component={RekodAdlitemPage} />
      </Switch>
      {import.meta.env.DEV && <AgentFeedback />}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
