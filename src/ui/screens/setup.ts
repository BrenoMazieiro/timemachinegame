import { ProviderType, ProviderConfig } from "../../llm/provider";
import { getProviderDisplayName, getDefaultModel } from "../../llm/index";
import { saveAPIConfig, loadAPIConfig } from "../../game/storage";

export interface SetupCallbacks {
  onComplete: (config: ProviderConfig) => void;
}

export function renderSetupScreen(
  container: HTMLElement,
  callbacks: SetupCallbacks,
): void {
  const existingConfig = loadAPIConfig();

  container.innerHTML = `
    <div class="setup-screen">
      <h1>TIME MACHINE</h1>
      <p class="subtitle">Ancient Rome Simulator</p>

      <div class="setup-intro">
        <p>You are about to enter a VR simulation of an ancient Roman village.</p>
        <p>Your mission: Use your knowledge from the future to help the village progress.</p>
        <p>The villagers are powered by AI - convince them to adopt new ideas!</p>
      </div>

      <div class="setup-form">
        <h2>API Configuration</h2>
        <p class="setup-note">Your API key is stored locally and never sent anywhere except to the AI provider.</p>

        <div class="form-group">
          <label for="provider-select">AI Provider:</label>
          <select id="provider-select">
            <option value="ollama" ${existingConfig?.type === "ollama" ? "selected" : ""}>
              ${getProviderDisplayName("ollama")}
            </option>
            <option value="claude" ${existingConfig?.type === "claude" ? "selected" : ""}>
              ${getProviderDisplayName("claude")}
            </option>
            <option value="openai" ${existingConfig?.type === "openai" ? "selected" : ""}>
              ${getProviderDisplayName("openai")}
            </option>
            <option value="gemini" ${existingConfig?.type === "gemini" ? "selected" : ""}>
              ${getProviderDisplayName("gemini")}
            </option>
          </select>
        </div>

        <div class="form-group" id="api-key-group">
          <label for="api-key" id="api-key-label">API Key:</label>
          <input
            type="password"
            id="api-key"
            placeholder="Enter your API key"
            value="${existingConfig?.apiKey || ""}"
          />
          <span class="form-hint" id="api-key-hint"></span>
        </div>

        <div class="form-group">
          <label for="model-select">Model (optional):</label>
          <input
            type="text"
            id="model-select"
            placeholder="Leave blank for default"
            value="${existingConfig?.model || ""}"
          />
          <span class="form-hint" id="model-hint">Default: ${getDefaultModel(existingConfig?.type || "ollama")}</span>
        </div>

        <div class="form-actions">
          <button id="start-game" class="btn btn-primary btn-large">Enter the Simulation</button>
        </div>

        <div id="setup-error" class="error-message" style="display: none;"></div>
      </div>
    </div>
  `;

  // Event handlers
  const providerSelect = document.getElementById(
    "provider-select",
  ) as HTMLSelectElement;
  const apiKeyInput = document.getElementById("api-key") as HTMLInputElement;
  const apiKeyLabel = document.getElementById(
    "api-key-label",
  ) as HTMLLabelElement;
  const apiKeyHint = document.getElementById("api-key-hint") as HTMLSpanElement;
  const modelInput = document.getElementById(
    "model-select",
  ) as HTMLInputElement;
  const modelHint = document.getElementById("model-hint") as HTMLSpanElement;
  const startButton = document.getElementById(
    "start-game",
  ) as HTMLButtonElement;
  const errorDiv = document.getElementById("setup-error") as HTMLDivElement;

  function updateFormForProvider(type: ProviderType) {
    modelHint.textContent = `Default: ${getDefaultModel(type)}`;

    if (type === "ollama") {
      apiKeyLabel.textContent = "Ollama URL (optional):";
      apiKeyInput.type = "text";
      apiKeyInput.placeholder = "http://localhost:11434";
      apiKeyHint.innerHTML =
        'Leave blank for default. <a href="https://ollama.com" target="_blank">Install Ollama</a> and run: <code>ollama pull deepseek-r1</code>';
    } else {
      apiKeyLabel.textContent = "API Key:";
      apiKeyInput.type = "password";
      apiKeyInput.placeholder = "Enter your API key";
      apiKeyHint.textContent = "";
    }
  }

  // Initialize form state
  updateFormForProvider(providerSelect.value as ProviderType);

  providerSelect.addEventListener("change", () => {
    const selectedType = providerSelect.value as ProviderType;
    updateFormForProvider(selectedType);
  });

  startButton.addEventListener("click", async () => {
    const providerType = providerSelect.value as ProviderType;
    const apiKey = apiKeyInput.value.trim();
    const model = modelInput.value.trim() || undefined;

    // Ollama doesn't require an API key
    if (providerType !== "ollama" && !apiKey) {
      showError(errorDiv, "Please enter an API key.");
      return;
    }

    const config: ProviderConfig = {
      type: providerType,
      apiKey: apiKey || "", // Empty string for Ollama uses default URL
      model,
    };

    // Test the API connection
    startButton.disabled = true;
    startButton.textContent = "Testing connection...";
    errorDiv.style.display = "none";

    try {
      await testAPIConnection(config);
      saveAPIConfig(config);
      callbacks.onComplete(config);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Unknown error";
      if (
        providerType === "ollama" &&
        errorMessage.includes("Failed to fetch")
      ) {
        showError(
          errorDiv,
          "Cannot connect to Ollama. Make sure Ollama is running (start it with: ollama serve)",
        );
      } else {
        showError(errorDiv, `Connection failed: ${errorMessage}`);
      }
      startButton.disabled = false;
      startButton.textContent = "Enter the Simulation";
    }
  });
}

async function testAPIConnection(config: ProviderConfig): Promise<void> {
  const { createProvider } = await import("../../llm/index");
  const provider = createProvider(config);

  // Send a minimal test message
  await provider.chat(
    [{ role: "user", content: 'Say "ok"' }],
    'Respond with just "ok"',
  );
}

function showError(errorDiv: HTMLElement, message: string): void {
  errorDiv.textContent = message;
  errorDiv.style.display = "block";
}
