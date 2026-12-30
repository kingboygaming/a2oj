# GAME_VISION.md

## DNA ZOO — Tầm nhìn sản phẩm (Concept Vision Draft)

> **Trạng thái:** Draft khám phá concept. Không phải đặc tả chính thức.  
> **Phạm vi tài liệu:** Chỉ nghiên cứu/thiết kế. Không chứa quyết định Owner đã chốt.  
> **Ràng buộc:** Không dùng tài liệu/quyết định A2 Kingdom làm đặc tả cho DNA ZOO.

---

## 1. One-line vision

**DNA ZOO** là game sở thú trình duyệt xoay quanh việc **thu thập DNA, lai ghép để khám phá sinh vật mới**, và xây dựng một sở thú nơi mỗi sinh vật là một "phát hiện" có câu chuyện, giá trị trưng bày và hành vi riêng.

Không phải chỉ là "nuôi thú + gacha skin". Trọng tâm cảm xúc là: **tò mò → thí nghiệm → bất ngờ → tự hào khoe bộ sưu tập**.

## 2. Promise cho người chơi

| Người chơi đến vì... | DNA ZOO hứa gì? |
|---|---|
| Thích sưu tầm/collection | Bộ sưu tập sinh vật có độ hiếm, biến thể, và nhật ký khám phá rõ ràng |
| Thích thử nghiệm | DNA fusion có luật nhưng không đoán hết được; có "aha moment" khi ra sinh vật mới |
| Thích xây dựng | Sở thú là không gian trưng bày cá nhân, phản ánh tiến trình khám phá |
| Thích xem thứ hiếm | Đại Thú/sinh vật đột biến là mục tiêu dài hạn đáng theo đuổi |
| Chơi nhanh trên web | Phiên chơi ngắn 3–10 phút vẫn có tiến triển (1 lần ghép, 1 lần mở khóa, 1 lần chăm sóc) |

## 3. Bản sắc game (Identity Pillars)

1. **Discovery-first** — Khám phá sinh vật mới là phần thưởng trung tâm, không phải chỉ số tăng vô hạn.
2. **Readable weirdness** — Sinh vật lai/đột biến kỳ lạ nhưng đọc được: người chơi nhìn là đoán được nó mang DNA nào.
3. **Zoo as showcase** — Sở thú không chỉ là bảng quản lý; nó là nơi sinh vật "sống" và kể câu chuyện của người chơi.
4. **Casual depth** — Dễ chơi trong 1 phút, nhưng có chiều sâu cho người muốn tối ưu công thức/collection.
5. **Web-native & lightweight** — Trải nghiệm mượt trên trình duyệt, phù hợp hệ sinh thái A2OJ, không đè lên học tập/contest.

## 4. Điều DNA ZOO KHÔNG cố làm (Anti-goals)

- Không phải game mô phỏng quản lý quá phức tạp kiểu tycoon hardcore ở MVP.
- Không phải game chiến đấu PvP thời gian thực.
- Không phải gacha trả phí trá hình (nếu có monetization sau này cũng phải Owner quyết định; mặc định thiết kế không dựa vào pay-to-win).
- Không phải bản sao Pokémon/Zoo Tycoon/Spore; chỉ vay cảm giác "collection + discovery + management" ở mức cảm hứng.
- Không biến DNA thành bảng xác suất khô khan hiển thị toàn bộ công thức ngay từ đầu.

## 5. Đối tượng người chơi giả định (cần Owner xác nhận)

| Nhóm | Mô tả | Nhu cầu chính |
|---|---|---|
| Học sinh A2OJ (primary hypothesis) | 10–18 tuổi, dùng web, thời gian rảnh ngắn | Vui nhanh, có thứ để khoe, không cản trở học |
| Casual collector | Thích sưu tầm, hoàn thành bộ | Codex, độ hiếm, mục tiêu rõ |
| Creative experimenter | Thích thử công thức | Lai ghép có chiều sâu, ghi nhận thử nghiệm |

**PENDING (Owner):** Đối tượng ưu tiên chính thức là ai? (ảnh hưởng tone art, độ phức tạp UI, nhịp tiến triển).

## 6. Cảm xúc mục tiêu theo nhịp chơi

```
Bắt đầu phiên
  -> "Mình có DNA mới để thử" (curiosity)
    -> Chọn DNA ghép (anticipation)
      -> Animation/ritual ghép (tension)
        -> Ra kết quả (surprise/delight)
          -> Đặt vào sở thú / thấy nó hoạt động (pride)
            -> Nhận tài nguyên/mở khóa (progress)
              -> Muốn thử tiếp (loop)
```

Khoảnh khắc "đỉnh" cần được bảo vệ:
- **First fusion:** lần ghép đầu tiên phải cho kết quả thú vị (không tầm thường).
- **First rare/mutation:** xuất hiện sớm vừa đủ để tạo hy vọng.
- **First Đại Thú:** là mục tiêu trung/dài hạn, không cho quá sớm, không quá xa.

## 7. Fantasy & tone

**Fantasy:** "Nhà quản lý sở thú kiêm nhà nghiên cứu DNA" — người chơi khám phá ranh giới giữa tự nhiên và tưởng tượng.

**Tone đề xuất (PENDING):** kỳ ảo khoa học nhẹ (whimsical science fantasy), thân thiện, không kinh dị, không quá trẻ con. Có thể điều chỉnh theo art direction Owner chọn.

## 8. Phạm vi concept hiện tại (để khám phá)

- Core loop: thu thập DNA → ghép → nhận sinh vật → đặt vào sở thú → nhận tài nguyên → mở khóa DNA/khu vực mới.
- Hệ thống DNA có thuộc tính, di truyền, đột biến, công thức khám phá.
- Sở thú là lớp quản lý/trưng bày, có thể có khách tham quan như nguồn thu nhẹ (PENDING).
- Đại Thú là nhóm đặc biệt hiếm.

## 9. Rủi ro sản phẩm cấp cao

| Rủi ro | Tác động | Hướng giảm thiểu |
|---|---|---|
| Fusion chỉ là RNG vô nghĩa | Mất cảm giác khám phá | Trait/recipe rules + kết quả có thể suy luận một phần |
| Sở thú chỉ là menu | Mất fantasy "zoo" | Sinh vật có idle behavior, nhu cầu môi trường, bố cục có ý nghĩa |
| Scope nổ vì sinh vật/3D | Không ship được MVP | MVP giới hạn DNA pool + creature count + 2D/2.5D ưu tiên |
| Làm phiền A2OJ | Ảnh hưởng học tập | Tách route/module, tải asset lazy, không nối reward học tập mặc định |
| Đại Thú quá dễ/khó | Mất động lực | Pity/discovery milestones (PENDING cân bằng) |

## 10. Tiêu chí thành công của concept (trước khi vào implementation)

Concept được xem là đủ chín để chuyển detailed design khi:
- Owner chốt được gameplay trung tâm (fusion-first hay zoo-first).
- Owner chốt được hướng hình ảnh (2D/2.5D/3D + art style).
- Có MVP scope đủ nhỏ để build trong trình duyệt.
- Có mô hình DNA fusion đủ thú vị trên giấy (không chỉ random table).
- Có ranh giới tích hợp A2OJ rõ ràng, không ảnh hưởng judge/contest/core learning.

## 11. Câu hỏi mở cho Owner

1. DNA ZOO nên là game "chơi 5 phút mỗi ngày" hay "chơi lâu như management sim"?
2. Sinh vật mới có được đặt tên/lưu vào bộ sưu tập cá nhân không?
3. Có cho phép chia sẻ/khoe sinh vật trong A2OJ không? (PENDING, ảnh hưởng social scope)
4. Đại Thú nên là "boss collection" hiếm cực hay mục tiêu đạt được trong vài giờ?
5. Tone tổng thể: dễ thương, kỳ ảo, giả khoa học, hay bán thực tế?
