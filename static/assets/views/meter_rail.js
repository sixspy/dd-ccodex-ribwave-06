window.MeterRail = {
  props: {
    power: { type: Array, default: () => [] },
    onAir: { type: Array, default: () => [] },
    scrap: { type: Array, default: () => [] },
    airworthiness: { type: Object, default: null },
  },
  computed: {
    aired() {
      const seen = new Set();
      const rows = [];
      for (const slot of this.onAir) {
        const key = (slot.pi_hex || "") + ":" + slot.id;
        if (seen.has(key)) continue;
        seen.add(key);
        rows.push(slot);
      }
      return rows.slice(0, 40);
    },
  },
  methods: {
    width(needle) {
      const ratio = Number(needle.ratio) || 0;
      return Math.max(4, Math.min(100, Math.round(ratio * 100))) + "%";
    },
    music(slot) {
      if (slot.music === 1) return "音乐";
      if (slot.music === 0) return "语音";
      return "";
    },
  },
  template: `
    <aside class="rail stack-rail">
      <section class="rail-block">
        <header class="rail-head"><p class="eyebrow">右轨</p><h2>发射功率针</h2></header>
        <div class="rail-scroll">
          <article
            v-if="airworthiness"
            class="gate-card"
            :class="airworthiness.airable ? 'gate-ok' : 'gate-bad'"
          >
            <header>
              <strong>齐套可播闸门</strong>
              <span class="gate-lamp">{{ airworthiness.airable ? '齐套可播' : '禁播挂账' }}</span>
            </header>
            <div class="sub">
              畸形 TMC 废组 {{ airworthiness.tmc_blocked }} 条
              · 播出册 {{ airworthiness.air_total }} 条
              · 废组匣 {{ airworthiness.scrap_total }} 条
            </div>
            <div class="sub" v-if="!airworthiness.books_consistent || airworthiness.tmc_in_air_book">
              两册账目对不拢，强制红灯
            </div>
          </article>
          <article v-for="needle in power" :key="needle.site_code" class="needle" :class="{ hot: needle.over }">
            <header>
              <strong>{{ needle.site_name }}</strong>
              <span>{{ needle.alarm }}</span>
            </header>
            <div class="sub">{{ needle.needle_w }} / {{ needle.licensed_w }} 瓦 · 驻波 {{ needle.vswr }}</div>
            <div class="well"><span :style="{ width: width(needle) }"></span></div>
          </article>
          <p v-if="!power.length" class="empty">功率板还没有针位</p>
        </div>
      </section>
      <section class="rail-block">
        <header class="rail-head"><h2>在播册</h2></header>
        <div class="rail-scroll book-grid">
          <article v-for="slot in aired" :key="slot.id" class="slot-card">
            <strong>{{ slot.call_name || slot.pi_hex }} · {{ slot.group_code }}</strong>
            <span class="sub">{{ slot.encoder_lane }} · {{ slot.pty_name }} {{ music(slot) }}</span>
            <span class="ps" v-if="slot.ps_assembled">节目名 {{ slot.ps_assembled }}</span>
            <span class="ps" v-else-if="slot.segment_text">{{ slot.segment_text }}</span>
            <div class="freq" v-if="slot.af_plan && slot.af_plan.length">
              <i v-for="mhz in slot.af_plan" :key="mhz">{{ Number(mhz).toFixed(1) }}</i>
            </div>
          </article>
          <p v-if="!aired.length" class="empty">正式播出册还是空的</p>
        </div>
      </section>
      <section class="rail-block">
        <header class="rail-head"><h2>废组匣</h2></header>
        <div class="rail-scroll">
          <article v-for="ticket in scrap" :key="ticket.id" class="scrap-card">
            <strong>{{ ticket.reel_no || ('带轴 ' + ticket.reel_id) }}</strong>
            <span class="ps">{{ ticket.reason_text }}</span>
          </article>
          <p v-if="!scrap.length" class="empty">废组匣是空的</p>
        </div>
      </section>
    </aside>
  `,
};
