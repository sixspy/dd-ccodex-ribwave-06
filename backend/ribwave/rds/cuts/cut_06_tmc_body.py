"""切口 6：交通消息事件体畸形禁入播出册。

落地口径（机房定案，禁止改口）——乙路径：
畸形 TMC 分组单独隔离到废组匣持久化计数（reason_code=TMC_BODY），
同批其余合规分组照常进正式播出册，两册账目严格分离；不做整批连坐撤回。
三处读数（事件解析面 / 正式播出册 / 功率可播板）同源，
统一以 domain.tmc_body 的 TMC_BODY 判语为准。

wired() 不写死 True：拿一组前缀非单帧的 8A 畸形组过一遍 codec，
只有判语里确实出现 TMC_BODY 才算接线完成。
"""

from ribwave.domain.group_codec import GroupCodec
from ribwave.domain.tmc_body import TMC_BODY_CODE

CUT_ID = 6
TITLE = "交通消息事件体畸形禁入播出册"
SYMPTOM = "TMC 体畸形仍入正式播出册"


def wired() -> bool:
    try:
        codec = GroupCodec()
        # 前缀 01 = 多帧首帧，单帧带轴拼不出完整事件体，必须判畸形。
        group = codec.build_tmc(
            pi=0xC201,
            tp=1,
            pty=10,
            service_id=1,
            group_flag=0,
            direction=1,
            extent=2,
            location=0x042,
            event_code=0x00A,
            prefix=0b01,
        )
        reading = codec.interpret(group)
    except Exception:
        return False
    return any(reason.code == TMC_BODY_CODE for reason in reading["reasons"])
