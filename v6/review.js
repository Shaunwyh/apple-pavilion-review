/* Review notes stay outside the consumer preview. */
window.renderReviewNotes = ({ act }) => {
  document.getElementById('review-panel').innerHTML = `
    <div class="review-intro"><small>同一个苹果馆 · 完整频道</small><h1>整页设计方案</h1><p>两个主要组货区，搭配与帮选各有任务。</p></div>
    <div class="plan-detail">
      <h3>从上到下</h3>
      <ol>
        <li><span>01</span>活动 Banner / 独立活动页</li>
        <li><span>02</span>固定资源位 / 独立品类页</li>
        <li><span>03</span>品质选购 / 好成色精选、准新机</li>
        <li><span>04</span>优惠购 / 秒杀、爆款双Tab</li>
        <li><span>05</span>搭配选购更划算 / 确认设备后选配</li>
        <li><span>06</span>帮选 / 先需求，再候选</li>
        <li><span>07</span>Feed / 全部商品与独立筛选</li>
      </ol>
      <h3>好成色与准新机怎么放</h3>
      <p>已确认准新机是有独立准入标准或权益的频道。因此放在品质选购下，与好成色精选做两个Tab；不新增整层，也不降为普通成色标签。</p>
      <p>好成色精选展示本机成色、电池与瑕疵；准新机突出频道身份、独立准入与权益，更多进入自己的频道。默认露出样例去重，完整货池不强制互斥。</p>
      <h3>点击规则</h3>
      <p>商品卡 → 本机。品质与优惠Tab只切自己的楼层；更多 → 当前频道。搭配先选设备，再露匹配商品。</p>
    </div>
    <button class="reset" ${act('reset')}>重置演示</button>
    <p class="sample">评审原型 · 商品、价格、机况与频道归属均为样例。</p>`;

  document.getElementById('context').innerHTML = `
    <h3>点击体验承接</h3>
    <button class="demo" ${act('collection','nearnew')}>品质选购 → 准新机专区<span>独立货池 → 本机详情 ›</span></button>
    <button class="demo" ${act('demo','mac')}>5000元内选Mac剪视频<span>推荐 → 比较 → 本机详情 ›</span></button>
    <h3>按讨论意见做的取舍</h3>
    <p>主要组货控制为品质选购、优惠购两组。准新机在品质层内切换，不再增加完整楼层。搭配未确认设备时只露轻入口，确认后展开两件；帮选负责需求澄清，不重复铺货。</p>
    <h3>优惠购为什么保留标题</h3>
    <p>标题说明这一组提供优惠，两个Tab保留独立频道身份。标题本身不跳聚合页，下面直接露货，没有增加选购步骤。</p>
    <h3>需要业务明确的两件事</h3>
    <p>准新机：已确认有独立标准或权益，但具体条款与库存形态未提供。示例单独标注频道归属，频道标准摘要与权益需替换为业务确认文案，未把99新或电池比例自动算成准新。若是标准化深库存，频道内应承接选规格；当前只演示具体单机。</p>
    <p>Tab默认展示顺序要由供给和目标人群决定。第二Tab曝光较少，应观察有效商详、成交和全页退出，不只看切换点击率。</p>
    <p>搭配更划算：当前只演示选配；上线需要搭配专享价、券或其他真实价格利益。未确定规则前，不虚构组合价或省钱金额。</p>
    <h3>图文材料</h3>
    <p><a href="review-assets/00-overview.jpg" target="_blank">整页长图与说明 ↗</a></p>
    <p><a href="review-assets/06-quality-channel.jpg" target="_blank">好成色与准新机承接 ↗</a></p>
    <p><a href="review-assets/04-campaign-tabs.jpg" target="_blank">优惠购Tab与承接 ↗</a></p>`;
};
