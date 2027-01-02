import {feeds} from "./test/feeds"
import VoyageChart from "./test/VoyageChart"

const time=180
const example=feeds(time,0,60,1)
const sample=example.equipment()[0]
const positions=example.positions()[0]

export default function TrendExample(){
  return <div className="trend-example">
    <VoyageChart sample={sample} positions={positions} positionTime={time} arrived={false} delayed={[]}/>
  </div>
}
