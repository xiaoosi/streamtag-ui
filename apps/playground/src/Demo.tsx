import { useEffect, useRef, useState } from 'react';
import { defineComponent, StreamRenderer } from 'streamtag-ui';
import { z } from 'zod';
import { components } from './components';
import { useReplay } from './replay/useReplay';
import './demo.css';

function ProfitSlider({ revenue, cost }: { revenue: number; cost: number }) {
  const [cut, setCut] = useState(0);
  const profit = revenue - cost * (1 - cut / 100);
  return (
    <div className="profit-box">
      <label>
        Cost reduction <b>{cut}%</b>
        <input
          type="range"
          min="0"
          max="30"
          step="1"
          aria-label="Cost reduction"
          value={cut}
          onChange={(e) => setCut(e.currentTarget.valueAsNumber)}
        />
      </label>
      <div>
        June profit<output>${profit.toFixed(2)}k</output>
      </div>
    </div>
  );
}

export const demoComponents = [
  ...components,
  defineComponent({
    name: 'profit-slider',
    description:
      'Explore how cutting costs affects profit. Supply monthly revenue and cost in thousands of dollars.',
    schema: z.object({ revenue: z.number(), cost: z.number() }),
    component: ProfitSlider,
  }),
];

const parts = [
  {
    kind: 'HTML',
    source: `<p>Revenue rose <strong>48%</strong> from January to June. Costs grew 29%.</p>`,
  },
  {
    kind: 'React',
    source: `<line-chart>
  <title>Revenue vs. costs</title>
  <series>
    <item><name>Revenue</name>
      <data>
        <item>58</item><item>62</item>
        <item>61</item><item>73</item>
        <item>79</item><item>86</item>
      </data>
    </item>
    <item><name>Costs</name>
      <data>
        <item>24</item><item>25</item>
        <item>26</item><item>28</item>
        <item>29</item><item>31</item>
      </data>
    </item>
  </series>
</line-chart>`,
  },
  {
    kind: 'HTML',
    source: `<p>What if we cut June costs? <strong>Try the slider.</strong></p>`,
  },
  {
    kind: 'React',
    source: `<profit-slider>
  <revenue>86</revenue>
  <cost>31</cost>
</profit-slider>`,
  },
];
export const demoSource = parts.map((p) => p.source).join('\n');

function SourceBlock({ kind, text }: { kind: string; text: string }) {
  const code = useRef<HTMLPreElement>(null);
  useEffect(() => {
    if (code.current)
      code.current.scrollTop = text.endsWith('</line-chart>')
        ? 0
        : code.current.scrollHeight;
  }, [text]);
  if (!text) return null;
  return (
    <div className="source-part" data-kind={kind}>
      <b>{kind}</b>
      <pre ref={code}>{text}</pre>
    </div>
  );
}

export function Demo() {
  const stream = useReplay(demoSource);
  useEffect(() => {
    stream.setChunkSize(2);
    stream.setIntervalMs(24);
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches)
      stream.complete();
    else stream.play();
  }, []);
  let offset = 0;
  return (
    <div className="showcase">
      <nav>
        <strong>
          <span>&lt;/&gt;</span> StreamTag UI
        </strong>
        <a href="https://github.com/xiaoosi/streamtag-ui">GitHub ↗</a>
      </nav>
      <main>
        <h1>
          HTML and React. <em>One reply.</em>
        </h1>
        <p>
          Watch an AI answer turn into a chart and a calculator you can use.
        </p>
        <section aria-label="Mixed reply replay">
          <div className="feed">
            <header>
              Incoming markup <small>Sample replay</small>
            </header>
            <div className="blocks">
              {parts.map(({ kind, source }, i) => {
                const text = stream.content.slice(
                  offset,
                  offset + source.length,
                );
                offset += source.length + 1;
                return <SourceBlock key={i} kind={kind} text={text} />;
              })}
            </div>
          </div>
          <div className="result">
            <div className="prompt">
              How did revenue and costs change in H1?
            </div>
            <div className="assistant-label">Assistant</div>
            <StreamRenderer
              components={demoComponents}
              content={stream.content}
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
