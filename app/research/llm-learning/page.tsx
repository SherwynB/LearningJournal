import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "LLM-Learning / Aurora",
  description: "A detailed look at the stack and current status of Aurora, a local Windows voice-assistant prototype.",
};

const stack = [
  {
    title: "Application",
    items: ["Python 3.11 or 3.12", "argparse command-line entry points", "python-dotenv configuration", "setuptools packaging"],
  },
  {
    title: "Speech",
    items: ["faster-whisper transcription", "sounddevice microphone capture", "soundfile, NumPy, and SciPy audio handling", "English, Russian, and Chinese language filtering"],
  },
  {
    title: "LLM and memory",
    items: ["Ollama with qwen3:8b as the default model", "ChromaDB persistent conversation memory", "sentence-transformers through the Chroma stack", "Short-term history held in memory for the active session"],
  },
  {
    title: "Voice and avatar",
    items: ["Echo-TTS with separate language reference clips", "PyTorch and torchaudio", "VMC messages over OSC", "Optional VSeeFace control for a VRM0 avatar"],
  },
];

const flow = [
  {
    title: "Capture one spoken phrase",
    body: "sounddevice reads the selected Windows microphone as mono float32 audio. By default Aurora processes 100 ms blocks at 16 kHz, keeps 300 ms of audio from just before speech begins, and starts recording when the block's RMS energy crosses the configured threshold. It stops after 0.8 seconds of silence or after the 20-second maximum, so each pass through the loop handles one utterance.",
  },
  {
    title: "Transcribe the audio locally",
    body: "WhisperService reshapes the recording into a one-dimensional NumPy array and passes it to faster-whisper. The model is loaded only when transcription is first needed. The default automatic runtime selects CUDA with float16 when a compatible GPU is available, otherwise CPU with int8. Transcription uses Whisper's VAD filter, a configurable beam size, and no previous-text conditioning.",
  },
  {
    title: "Accept or reject the detected language",
    body: "Aurora checks Whisper's language result and the transcript itself. Chinese characters map to Chinese, Cyrillic maps to Russian, and langdetect provides a fallback for longer Latin-script text. English, Russian, and Chinese continue through the pipeline; unsupported input stops before profile data, ChromaDB, or Ollama are called.",
  },
  {
    title: "Build the local context",
    body: "Before asking the model, Aurora adds the new message to the current session history. It extracts only explicitly stated profile details, such as a name, interest, pet, language being studied, or a direct request to remember something. It also queries ChromaDB for up to five relevant completed turns. The prompt combines those results with up to ten recent in-memory messages; the model is not used to invent profile facts.",
  },
  {
    title: "Generate and clean the reply",
    body: "PromptBuilder gives the context and current message to the Ollama client, using qwen3:8b by default. Ollama streams response chunks and SentenceBuffer releases complete sentences. The prompt asks for one private expression tag - neutral, joy, fun, sorrow, or angry - at the start. AssistantEngine removes that tag before the reply is printed, spoken, or stored and falls back to neutral when the tag is missing or invalid.",
  },
  {
    title: "Store the completed turn",
    body: "When a non-empty reply is returned, Aurora adds it to the short-term history and saves the user-and-assistant pair to the persistent Chroma collection with a UTC timestamp. Explicit profile facts are stored separately in a local JSON file. Both forms of memory live under the ignored data directory rather than in the public repository.",
  },
  {
    title: "Optionally synthesize the voice",
    body: "When Echo-TTS is enabled, Aurora chooses the private English, Russian, or Chinese reference clip that matches the accepted input language. Echo-TTS runs on CUDA when available and otherwise uses the CPU. The generated samples are converted to 16-bit mono WAV audio at 44.1 kHz, then played locally.",
  },
  {
    title: "Optionally animate the avatar",
    body: "With VMC enabled, Aurora maps the private expression tag to a VSeeFace blendshape and analyzes the generated WAV in 50 ms frames to drive the A mouth shape. It sends those values and restrained generated root motion over OSC/UDP to the configured VMC receiver. When playback ends, it closes the mouth, clears the expression, and returns the root pose to neutral.",
  },
];

export default function LLMLearningPage() {
  return (
    <main id="main-content" className="article-page project-article-page">
      <header className="article-mast tool-mast project-mast">
        <div className="shell article-mast-inner">
          <div className="article-mast-index"><Link href="/research">Learning Journal</Link><span>Local AI</span></div>
          <div className="article-mast-grid">
            <h1>LLM-Learning / Aurora</h1>
            <div>
              <p>Aurora is a local Windows voice-assistant experiment that connects speech recognition, a local language model, local memory, optional voice output, and optional avatar control.</p>
              <dl className="article-meta">
                <div><dt>Version</dt><dd>0.1.0</dd></div>
                <div><dt>Status</dt><dd>Early prototype</dd></div>
                <div><dt>Platform</dt><dd>Windows 10 or 11</dd></div>
              </dl>
            </div>
          </div>
        </div>
      </header>

      <div className="tool-reading shell project-reading">
        <aside className="article-source">
          <span>Repository</span>
          <a href="https://github.com/SherwynB/LLM-Test" target="_blank" rel="noreferrer">GitHub <span aria-hidden="true">↗</span></a>
          <span className="project-source-note">Reviewed at commit 45b4b3f</span>
        </aside>

        <article>
          <section className="tool-section project-status">
            <span>Current status</span>
            <h2>An early source release</h2>
            <p>The repository is version 0.1.0 and has the main pipeline, setup documentation, unit tests, and separate manual checks for language detection, speech recognition, voice output, and avatar transport. I would still treat it as a prototype. Running the complete project locally requires model downloads and private voice or avatar assets.</p>
          </section>

          <section className="tool-section workflow-section">
            <h2>From microphone input to reply</h2>
            <p className="project-flow-intro">Aurora runs the following sequence for each spoken turn. Voice and avatar output are optional; the speech, language, context, and local-model stages make up the core path.</p>
            <ol className="numbered-list">
              {flow.map((step) => <li className="flow-step" key={step.title}><div><strong>{step.title}</strong><p>{step.body}</p></div></li>)}
            </ol>
          </section>

          <section className="tool-section">
            <h2>Tech stack</h2>
            <div className="project-stack-grid">
              {stack.map((group) => (
                <section key={group.title}>
                  <h3>{group.title}</h3>
                  <ul className="plain-list">{group.items.map((item) => <li key={item}>{item}</li>)}</ul>
                </section>
              ))}
            </div>
          </section>

          <section className="tool-section">
            <h2>Local data and privacy</h2>
            <p className="project-prose">The public repository contains source and configuration templates only. Conversation history, Chroma data, model weights, voice recordings, avatar files, the virtual environment, and the private <code>.env</code> file are all intended to stay on the local machine.</p>
          </section>

          <section className="tool-section">
            <h2>What to keep in mind</h2>
            <ul className="plain-list">
              <li>The conversation loop handles one spoken turn at a time.</li>
              <li>The input guard is limited to English, Russian, and Chinese.</li>
              <li>Whisper, Ollama, and Echo-TTS need their own local models or downloads.</li>
              <li>Voice reference clips and avatar assets are deliberately not included in the repository.</li>
              <li>Aurora&apos;s original code does not yet have a selected license.</li>
            </ul>
          </section>

          <footer className="article-return"><Link href="/research">← All journal entries</Link></footer>
        </article>
      </div>
    </main>
  );
}
