import { datasheet as ds } from "tscircuit"
import logo from "./tscircuit-logo.svg" with { type: "text" }
import step from "./gain2-step.svg" with { type: "text" }

const imageUrl = (svg: string) =>
  "data:image/svg+xml," + encodeURIComponent(svg)

export default () => (
  <ds.document
    part="GAIN2"
    title="Selectable gain amplifier"
    revision="A"
    date="2026-12-21"
    logo={{ src: imageUrl(logo), alt: "tscircuit" }}
    subtitle="Example device with two voltage gains"
  >
    <ds.page runningTitle="GAIN2 • Operation">
      <ds.columns>
        <ds.group>
          <ds.section title="Features">
            <ds.p>
              GAIN2 buffers a signal or doubles its amplitude. A single control
              input selects the gain while the amplifier is enabled.
            </ds.p>
            <ds.list items={["Two gain settings", "Digital enable input"]} />
          </ds.section>
          <ds.contents depth={1} />
        </ds.group>
        <ds.pinout
          caption="Six-pin package, top view"
          outline="small_outline"
          pins={[
            [1, "VIN", "I", "Input voltage"],
            [2, "SEL", "I", "Gain select"],
            [3, "GND", "P", "Ground"],
            [4, "VOUT", "O", "Output voltage"],
            [5, "EN", "I", "Enable"],
            [6, "VCC", "P", "Supply"],
          ]}
        />
      </ds.columns>
      <ds.section title="Setting the gain">
        <ds.p>
          Drive <strong>EN</strong> high, then set SEL according to{" "}
          <ds.ref to="gain" />. See <ds.ref to="curve" /> for the response.
        </ds.p>
        <ds.columns>
          <ds.schematic
            alt="SEL selects a gain of 1 or 2 on U1."
            caption="Control inputs"
          >
            <chip
              name="U1"
              pinLabels={{
                pin1: "VIN",
                pin2: "SEL",
                pin3: "GND",
                pin4: "VOUT",
                pin5: "EN",
                pin6: "VCC",
              }}
              schPinArrangement={{ leftSide: [1, 2, 5], rightSide: [6, 4, 3] }}
            />
            <trace from="U1.VCC" to="net.VCC" />
            <trace from="U1.GND" to="net.GND" />
            <ds.pinstate pin="U1.SEL" lowLabel="1×" highLabel="2×" />
          </ds.schematic>
          <ds.group>
            <ds.table
              name="gain"
              caption="Gain selection"
              columns={["SEL", "Gain", "Output"]}
              rows={[
                ["Low", 1, "VIN"],
                ["High", 2, "2 × VIN"],
              ]}
            />
            <ds.p tone="note">
              Changing SEL changes the gain without changing the input voltage.
            </ds.p>
          </ds.group>
        </ds.columns>
      </ds.section>
    </ds.page>
    <ds.page runningTitle="GAIN2 • Transfer function">
      <ds.section title="Output voltage">
        <ds.p>Multiply the input voltage by the selected gain G.</ds.p>
        <ds.equation
          latex="V_{out} = G V_{in}"
          alt="Output equals gain times input."
        />
        <ds.plot
          name="curve"
          caption="Ideal output for each gain"
          xAxis={{ label: "Input (V)", domain: [0, 1] }}
          yAxis={{ label: "Output (V)", domain: [0, 2] }}
          series={[
            {
              name: "SEL low",
              points: [
                [0, 0],
                [1, 1],
              ],
            },
            {
              name: "SEL high",
              points: [
                [0, 0],
                [1, 2],
              ],
            },
          ]}
        />
        <ds.columns>
          <ds.header title="Worked example">
            <ds.p>
              Hold VIN at 0.75 V. Switching SEL from low to high doubles the
              output.
            </ds.p>
            <ds.code>0.75 V × 2 = 1.50 V</ds.code>
            <ds.p tone="note">These examples assume ideal gain.</ds.p>
          </ds.header>
          <ds.image
            src={imageUrl(step)}
            alt="VOUT rises from 0.75 V to 1.50 V when SEL goes high."
            caption="Response to a gain change"
          />
        </ds.columns>
      </ds.section>
      <ds.region minY={610} height={85} framed>
        <ds.header title="About this example">
          <ds.p>
            GAIN2 is a fictional device for learning how to write datasheets in
            TSX.
          </ds.p>
          <ds.links
            items={[
              [
                "Datasheet element reference",
                "https://docs.tscircuit.com/elements/datasheet-document",
              ],
            ]}
          />
        </ds.header>
      </ds.region>
    </ds.page>
  </ds.document>
)
