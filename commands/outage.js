import axios from 'axios'

// 資料來源：臺北市停水資訊(大臺北地區) https://data.gov.tw/dataset/128236
const OUTAGE_API = 'https://webs.water.gov.taipei/apps/outage.asmx/outageOpenData'
const MAX_ITEMS = 5

export default async (event) => {
  try {
    const keyword = event.message.text.replace('停水', '').trim()

    const { data } = await axios.get(OUTAGE_API)

    const outages = data.filter((value) => {
      return value.SW_Area.includes(keyword)
    })

    if (outages.length === 0) {
      await event.reply(keyword ? `查無「${keyword}」的停水資訊` : '目前沒有停水資訊')
      return
    }

    const lines = outages.slice(0, MAX_ITEMS).map((value) => {
      return `📍 ${value.SW_Area}\n🗓 ${value.Date}\n🕒 ${value.Time}`
    })

    let text = `共 ${outages.length} 筆停水資訊，顯示前 ${Math.min(outages.length, MAX_ITEMS)} 筆：\n\n`
    text += lines.join('\n\n')
    if (outages.length > MAX_ITEMS) {
      text += `\n\n還有 ${outages.length - MAX_ITEMS} 筆，請輸入更精確的地址關鍵字，例如「停水 中山」`
    }

    await event.reply(text)
  } catch (error) {
    console.error(error)
  }
}
