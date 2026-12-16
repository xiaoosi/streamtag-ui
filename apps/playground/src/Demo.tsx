import { useEffect, useRef } from 'react';
import { StreamRenderer } from 'streamtag-ui';
import { components } from './components';
import { useReplay } from './replay/useReplay';
import './demo.css';

const repo = 'https://github.com/xiaoosi/streamtag-ui';
const start = `<line-chart>
  <title>Revenue vs. costs</title>
  <series>
    <item>
      <name>Revenue</name>
      <data>
        <item>58</item>
`;
const rest = `        <item>62</item>
        <item>61</item>
        <item>73</item>
        <item>79</item>
        <item>86</item>
      </data>
    </item>
    <item>
      <name>Costs</name>
      <data>
        <item>24</item>
        <item>25</item>
        <item>26</item>
        <item>28</item>
        <item>29</item>
        <item>31</item>
      </data>
    </item>
  </series>
</line-chart>`;

export const demoSource = start + rest;
export function Demo() {
  const stream = useReplay(rest);
  const code = useRef<HTMLPreElement>(null);
  useEffect(() => {
    stream.setChunkSize(1);
    stream.setIntervalMs(17);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      stream.complete();
    else stream.play();
  }, []);
  useEffect(() => {
    if (code.current) code.current.scrollTop = code.current.scrollHeight;
  }, [stream.cursor]);
  const text = start + stream.content;
  return (
    <div className="showcase">
      <nav>
        <strong>
          <span>&lt;/&gt;</span> StreamTag UI
        </strong>
        <a href={repo}>GitHub ↗</a>
      </nav>
      <main>
        <h1>
          Watch a React chart grow
          <br /> <em>as the model writes.</em>
        </h1>
        <p>
          Each number goes live when its tag closes. The chart stays
          interactive.
        </p>
        <section aria-label="Chart replay">
          <div className="feed">
            <header>
              Incoming markup <small>Sample replay</small>
            </header>
            <pre ref={code}>
              {text
                .split(/(\d+)/)
                .map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part))}
            </pre>
          </div>
          <div className="result">
            <header>
              React output <small>ECharts</small>
            </header>
            <StreamRenderer
              components={components}
              content={text}
              streaming={!stream.finished}
            />
          </div>
        </section>
        <footer>
          <button onClick={stream.playing ? stream.pause : stream.play}>
            {stream.finished ? 'Replay' : stream.playing ? 'Pause' : 'Resume'}
          </button>
          <span>Fictional data · No API key</span>
          <a href="?edit=chart">Edit in playground →</a>
        </footer>
      </main>
    </div>
  );
}
