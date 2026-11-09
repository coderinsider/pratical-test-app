import { AppProvider } from "./context/AppContext";
import DenseLayout from "./versions/data-dense/DenseLayout";

function App() {
  return (
    <AppProvider>
      <DenseLayout />
    </AppProvider>
  );
}

export default App;
