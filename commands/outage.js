import axios from 'axios'

// 資料來源：臺北市停水資訊(大臺北地區) https://data.gov.tw/dataset/128236
const OUTAGE_API = 'https://webs.water.gov.taipei/apps/outage.asmx/outageOpenData'
const MAX_ITEMS = 5

// 每筆停水資訊轉成一張 Flex bubble，點整張卡片或按鈕都會開啟地圖
const outageBubble = (value) => {
  const bubble = {
    type: 'bubble',
    body: {
      type: 'box',
      layout: 'vertical',
      spacing: 'sm',
      contents: [
        { type: 'text', text: value.SW_Area, weight: 'bold', wrap: true },
        { type: 'text', text: `🗓 ${value.Date}`, size: 'sm', wrap: true },
        { type: 'text', text: `🕒 ${value.Time}`, size: 'sm', wrap: true },
      ],
    },
  }

  if (value.MapUrl) {
    bubble.action = { type: 'uri', uri: value.MapUrl }
    bubble.footer = {
      type: 'box',
      layout: 'vertical',
      contents: [
        {
          type: 'button',
          style: 'link',
          action: { type: 'uri', label: '在地圖上查看', uri: value.MapUrl },
        },
      ],
    }
  }

  return bubble
}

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

    const bubbles = outages.slice(0, MAX_ITEMS).map(outageBubble)

    const result = await event.reply({
      type: 'flex',
      altText: `共 ${outages.length} 筆停水資訊`,
      contents: {
        type: 'carousel',
        contents: bubbles,
      },
    })

    if (result.message) {
      console.error(result)
    }
  } catch (error) {
    console.error(error)
  }
}
