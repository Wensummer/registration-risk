# 前端对接手册 — yg-ykzshq 业务侧

> 适配模块:`udp-microservices-demo` (artifact `yg-ykzshq`)
> UDP Framework v8.1.3-beta.3
> 文档版本:V1.14 / 2026-07-20
> 涵盖业务域:`shop`(入驻/管理/分类/商品/评价/收藏/分享/标签/Dashboard + P 端分类管理 + P 端店铺直管) + `location`(地图检索) + `mall`(M1-M7 全量) + `points`(账户 + 自助积分 V2.0) + `message`(消息中心) + `complaint`(投诉建议) + `activity`(社区活动 V3.0) + `system`(P 端工作台 V2.0)
> V1.4 变更:补全 P 端需规对齐 5 域(P 端分类管理 / P 端店铺直管 / 社区活动 V3.0 / 自助积分 V2.0 / P 端工作台),每个接口补充使用场景、请求示例、状态机约束、前端交互建议
> V1.5 变更:新增第十七章「网关鉴权白名单接口梳理」,列出 Nacos `udp-yg-gateway.yaml` 的 `auth.exclude-mappings` 配置项,明确强制免鉴权 + C 端公开浏览两类放行接口,以及业务侧游客兼容性说明
> V1.6 变更:`GET /api/shop/favorite/my` 改为分页接口,列表项扩展返回 店铺封面图(`shopCoverUrl`)/当日营业时间(`businessHours`)/评分(`avgScore`+`reviewCount`)/完整位置(`longitude`/`latitude`/`province`/`city`/`district`/`detailAddress`)/直线距离(`distance`,仅在请求携带定位时填充);响应类型由 `Result<List<ShopFavoriteResponse>>` 变更为 `Result<PageResult<ShopFavoriteResponse>>`(破坏性变更,前端需同步改)
> V1.7 变更:`ShopMapResponse` 新增 `categoryRootIcon`(一级分类图标 URL)与 `categoryIcon`(当前分类图标 URL)两个字段,影响 `/api/location/nearby/shop/page` 与 `/api/location/search/shop/page` 两个接口的响应;取自 `business_shop_category.category_icon`;店铺未配置分类时为 null,向后兼容
> V1.8 变更:商户分类图标字段存储策略由"直接存 URL"改为"存 annex_num(FileHub)";**破坏性变更**——(1) DB 列 `business_shop_category.category_icon` 长度 VARCHAR(200)→64,语义改为 annex_num;(2) P 端 create/update Request `categoryIcon` → `categoryIconAnnexNum`;(3) 所有 Response(C 端 `/shop/category/tree`、P 端 `/admin/shop/category/{detail,search,tree}`、地图 `/location/{nearby,search}/shop/page`)`categoryIcon` → `categoryIconUrl`,`categoryRootIcon` → `categoryRootIconUrl`,Service 层自动调 FileHub 兑换为 URL;(4) update 字段级更新时省略 `categoryIconAnnexNum` 不再清空已有图标(P0 修复);(5) 删除 C 端 `GET /api/shop/category/list`(无消费方,改用 `/tree`)
> V1.9 变更:`GET /api/shop/favorite/my` 新增两个**可选** Query 参数(向后兼容,旧前端不传仍按原行为):`categoryId`(店铺分类过滤,传一级分类自动展开到其全部二级分类;传二级分类精确匹配)、`sortBy`(排序规则,`favorite_time` 默认按收藏时间倒序 / `distance` 按直线距离由近及远);按距离排序时必须同时提供 `longitude`+`latitude`;为避免极端用户(数千收藏)下内存排序退化,`sortBy=distance` 仅取最近 1000 条收藏参与排序,触达上限后端打 warn 日志
> V1.10 变更:`GET /api/shop/favorite/my` 新增 `categoryIds`(**可选** Query 参数,`Long` 数组,最多 50 个)支持分类**多选过滤**;非空时优先于 `categoryId`,直接 IN 查询不展开(前端需自行展开 L1 到 L2 后传入);为空/null 时回退到 `categoryId` 原逻辑;向后兼容
> V1.11 变更:图片字段全链路对齐 FileHub 存 annex_num 策略,**破坏性变更**涉及 7 个域:(1) ShopSettle create/resubmit Request `shopImages` → `shopImageAnnexNums`(List<String>),`proofMaterials[].url` → `proofMaterials[].annexNum`;detail/审核 Response `shopImages` → `shopImageUrls`,`proofMaterials[].url` → `proofMaterials[].url`(改用 ProofMaterialView 视图,Service 批量兑换);(2) MallAftersale apply Request `refundImages` → `refundImageAnnexNums`,Response `refundImages` → `refundImageUrls`;(3) Complaint create Request `images` → `imageAnnexNums`,Response `images` → `imageUrls`;(4) Activity create/update Request `coverImage` → `coverAnnexNum`,card list/detail Response `coverImage` → `coverImageUrl`;(5) PointsReceipt submit/my/list/adminPage Response `receiptImage` → `receiptImageUrl`;(6) ShopAdminDetail Response 删除 `annexNum` 原始值泄露,新增 `shopImageUrls`(List<String>,Service 批量兑换);(7) MallCategory 字段同步(V1.8 已公告,本次复核)。各域 Service 自动调 FileHub 兑换,前端只需把"上传后拿到的 annex_num"填到 Request、把 Response 中的 `*Url` 字段当 URL 直接渲染。**例外**:`MallOrderItemResponse.coverImage` 仍是订单创建时的 URL 快照(读 mall_order_item.product_cover 列,FileHub URL 持久存储不会过期),保持不变。
> V1.12 变更:店铺分类新增**地图点位图标**字段 `mapPointIcon`(annex_num 策略,独立于分类图标 `categoryIcon`)。**破坏性变更**——(1) DB `business_shop_category` 新增 `map_point_icon varchar(64)` 列;(2) P 端 create/update Request 新增 `mapPointIconAnnexNum`(`@Size(max=64)`,可空,空值不清空已有图标,与 `categoryIconAnnexNum` 同款 P0 字段级更新规则);(3) C 端 `/api/shop/category/tree`、P 端 `/api/admin/shop/category/{detail,search,tree}` Response 新增 `mapPointIconUrl`(Service 自动批量调 FileHub 兑换,与 `categoryIconUrl` 共用一次 Feign 调用);(4) **地图落点语义切换**:`/api/location/nearby/shop/page` 与 `/api/location/search/shop/page` 的 `categoryRootIconUrl` / `categoryIconUrl` 字段含义变更为"地图点位图标 URL"(数据源由 `category_icon` 改为 `map_point_icon`),前端无须改字段名但需在 P 端分类管理上传专用地图图标;原 `categoryIconUrl` 仍用于分类管理/选择器 UI,数据源不变。向后兼容,旧数据未配置 `map_point_icon` 时地图接口返回 null。
> V1.13 变更:**全站图片 URL 字段统一加 `Url` 后缀**,**破坏性变更**涉及 mall + shop 两个域共 7 类字段:(1) Mall 商品列表/详情/P端列表 Response `coverImage` → `coverImageUrl`、`detailImages` → `detailImageUrls`(影响 `/api/mall/product/{page,search,detail}` + `/api/admin/mall/product/page`);(2) Mall 购物车 Response `coverImage` → `coverImageUrl`、`productImages` → `productImageUrls`(影响 `/api/mall/cart/list`);(3) Mall 结算页 Response `OrderItemSnapshot.coverImage` → `coverImageUrl`(影响 `/api/mall/order/confirm`);(4) Mall 订单明细 Response `coverImage` → `coverImageUrl`(影响 `/api/mall/order/{page,detail}` + `/api/admin/mall/order/{page,detail}`,**打破 V1.11 例外的 `MallOrderItemResponse.coverImage`**,订单明细也一并改名,`MallOrderItemDO.productCover` / DB 列 `product_cover` 不变);(5) Shop 店铺详情 Response `shopPhotos` → `shopPhotoUrls`(影响 `/api/shop/detail`);(6) Shop B 端商品 Response `productImages` → `productImageUrls`(影响 `/api/shop/product/list`);(7) Shop 评价列表 Response `reviewImages` → `reviewImageUrls`(影响 `/api/shop/review/{list,my/list,p/list}`);(8) Shop 标签模板 Response `tagIcon` → `tagIconUrl`(Java 字段重命名,DB 列 `tag_icon` 保留不动,DO 加 `@TableField("tag_icon")` 显式映射;影响 `/api/shop/tag/templates`)。**例外**:`MallProductAdminDetailResponse.images`(List<ProductImage>)保留不改,因类型是嵌套对象列表而非 URL 字符串,子字段 `ProductImage.url` 已对齐。所有 `*AnnexNum` / `*AnnexNums` Request 字段语义不变(annex_num 不是 URL)。
> V1.14 变更:**V1.4 设计增量补齐**,**破坏性变更 + 新增模块**涉及 mall + aftersale 两个域共 6 块:(1) 商品管理 P 端扩到 10 接口,新增 `/online`、`/offline`(CAS 替代 `/status`)、`/stock` + `/stock/logs`(库存调整 + 日志)、`/detail`、`/page`,新建 `business_mall_stock_log` 表;(2) 优惠券 V2.0 6 态状态机(DRAFT/SCHEDULED/ACTIVE/PAUSED/VOIDED/ENDED + OFFLINE 99),**旧状态码值域变更**(1→2、2→5、3→99,见 `mall_coupon_v2_migration.sql`),P 端扩到 13 接口(新增 `/detail`、`/publish`、`/pause`、`/resume`、`/void`、`/stock`、`/delete`,`/offline` 改为 V2.0 语义),新增 2 个 `@Scheduled` 任务(领券时间到激活 + 领券到期收尾),Coupon 新增 7 字段(is_stackable/scope_product_ids/receive_type/receive_valid_from/receive_valid_until/use_valid_type/valid_days);(3) 订单 V1.2 P 端扩到 8 接口,新增 `/detail`、`/batch/ship`(REQUIRES_NEW 单条独立事务)、`/smart/ship`(ADR-418 方案 A)、`/close`、`/remark`(内部备注)、`/logs`(操作时间线),新建 `business_mall_order_log` 表,新增 4 字段(`remark_internal` / `is_refunded` / `is_gift` / `gift_freight`);(4) 售后 V2.1 P 端新增 `/detail`、`/batch/audit`(CAS + 部分成功),列表 `/page` 支持 `isRefunded` 筛选;(5) **异常订单独立模块**(`/api/admin/aftersale/exception/*` 12 接口,新建顶级 `aftersale/` 包 + `business_exception_order` 表);(6) Dashboard 异常订单计数/列表接入真实数据(原硬编码 0 已消除)。详见第十八章。

---

## 零、环境地址与路由规则

| 环境 | baseUrl | 备注 |
|---|---|---|
| 测试 | `https://10.3.241.8:18443/micro-service` | 单域名按服务前缀路由(见下表) |
| 生产 | https://bminquan.hxwqzs.com/micro-service | — |

**测试环境路由前缀规则**:测试环境为单域名部署,前端必须按目标服务在 `baseUrl` 后拼接对应前缀,nginx/ingress 按前缀转发到后端服务。

| 目标服务 | URL 前缀 | 涉及接口 | 示例 |
|---|---|---|---|
| udp-admin(UDP 底座) | `${baseUrl}/udp-admin` | `/api/wxauth/*`(微信登录)、`/api/file/*`(底座文件) | `https://10.3.241.8:18093/micro-service/udp-admin/api/wxauth/login` |
| 文件中心(FileHub) | `${baseUrl}/yg-component` | `/filehub/tbFileRelation/*` | `https://10.3.241.8:18093/micro-service/yg-component/filehub/tbFileRelation/upload` |
| 业务侧 yg-ykzshq | `${baseUrl}/yg-ykzshq` | `/api/shop/*`、`/api/location/*`、`/api/mall/*`、`/api/admin/mall/*` | `https://10.3.241.8:18093/micro-service/yg-ykzshq/api/shop/detail?shopId=20001` |

> **注**:
> - `satoken` Header 在所有环境/所有服务前缀下都必带(除明确标注"网关白名单"的回调接口,如 `/api/mall/pay/callback/{channel}`)。

---

## 一、整体架构

```
微信小程序 / Web 前端
        │ HTTPS
        ▼
┌─────────────────────────────────────────┐
│  udp-microservices-gateway (8080)       │
│  - Sa-Token 鉴权                        │
│  - 注入身份头: X-Account-Id 等          │
└─────────────────────────────────────────┘
        │
        ├── /api/wxauth/**           ───► udp-admin (8081, UDP 底座)
        ├── /api/file/**             ───► udp-admin (FileHub 文件中心)
        ├── /api/shop/**             ───► yg-ykzshq (B 端店铺管理)
        ├── /api/admin/shop/**       ───► yg-ykzshq (P 端店铺直管 + 分类管理)
        ├── /api/location/**         ───► yg-ykzshq (地图检索)
        ├── /api/mall/**             ───► yg-ykzshq (商城 C 端)
        ├── /api/admin/mall/**       ───► yg-ykzshq (商城 P 端)
        ├── /api/points/**           ───► yg-ykzshq (积分 C 端 + 自助积分)
        ├── /api/admin/points/**     ───► yg-ykzshq (积分审核 P 端)
        ├── /api/activity/**         ───► yg-ykzshq (社区活动 C 端)
        ├── /api/admin/activity/**   ───► yg-ykzshq (社区活动 P 端)
        ├── /api/complaint/**        ───► yg-ykzshq (投诉 C 端)
        ├── /api/admin/complaint/**  ───► yg-ykzshq (投诉 P 端)
        ├── /api/message/**          ───► yg-ykzshq (消息中心)
        └── /api/admin/dashboard/**  ───► yg-ykzshq (P 端工作台)
```

**所有业务请求必须经过网关**,直连业务端口会缺身份头导致 `HeaderContext.getAccountId()` 抛异常。

**URL 前缀约定**:
- `/api/<domain>/**` — C 端接口(小程序用户调用,需 Sa-Token)
- `/api/admin/<domain>/**` — P 端接口(管理后台调用,需 Sa-Token + P 端角色)
- `/api/wxauth/**`、`/api/file/**` — 底座免鉴权或特殊鉴权

---

## 二、通用约定

### 2.1 请求基础约定

| 项 | 约定 |
|---|---|
| 协议 | HTTPS(开发环境 HTTP) |
| 编码 | UTF-8 |
| 数据格式 | JSON(`Content-Type: application/json`) |
| 鉴权 | `satoken: <token>` Header(登录后所有受保护接口必带) |
| 时间格式 | `yyyy-MM-dd HH:mm:ss`(GMT+8) |

### 2.2 统一响应格式 `Result<T>`

```json
{
  "code": 0,
  "msg": "success",
  "data": { ... }
}
```

| 字段 | 说明 |
|---|---|
| `code` | 0=成功,非 0=失败 |
| `msg`  | 提示信息(成功="success",失败=具体原因) |
| `data` | 业务数据(可为 null) |

### 2.3 分页响应格式 `PageResult<T>`

```json
{
  "code": 0,
  "data": {
    "records": [ ... ],
    "total": 100,
    "current": 1,
    "size": 10,
    "pages": 10
  }
}
```

| 字段 | 类型 | 说明 |
|---|---|---|
| `records` | Array | 当前页数据 |
| `total`   | Long  | 总记录数 |
| `current` | Long  | 当前页码(1-based) |
| `size`    | Long  | 每页条数 |
| `pages`   | Long  | 总页数 |

### 2.4 分页请求约定

分页请求统一放在 Request Body 里(POST)或 Query(GET),字段:

```json
{ "current": 1, "size": 10 }
```

| 字段 | 默认 | 限制 |
|---|---|---|
| `current` | 1 | ≥ 1 |
| `size`    | 10 | location 域 ≤ 50;评价域无上限(建议 10-20) |

### 2.5 鉴权流程

**1) 登录(免鉴权)**

```http
POST /api/wxauth/login
Content-Type: application/json

{ "jsCode": "<微信 wx.login() 拿到的 code>" }
```

响应:

```json
{
  "code": 0,
  "data": {
    "token": "xxxx-xxxx-xxxx",
    "accountId": 100001,
    "tenantId": 901476427991265281,
    "isNew": true
  }
}
```

**2) 后续所有业务请求**

```http
GET /api/shop/detail?shopId=123
satoken: xxxx-xxxx-xxxx
```

token 失效或缺失时返回:

```json
{ "code": 401, "msg": "未登录" }
```

### 2.6 错误码规则

- `code = 0`           —— 成功
- `code = 401`         —— 未登录
- `code = 403`         —— 无权限(如非 owner 操作他人店铺)
- `code = 400 + 校验消息` —— 参数校验失败
- `code = 500xx`       —— shop 业务域错误(详见下文错误码表)
- `code = 510xx`       —— location 业务域错误
- `code = 500`         —— 未知服务端错误

### 2.7 FileHub 文件上传(图片附件统一流程)

**所有需要上传图片的接口(店铺照片、商品图、评价图)走两步走**:

#### Step 1: 前端生成 annexNum + 调底座 FileHub 上传

**关键:`annexNum` 由前端生成并传给上传 API**(不是上传后从响应拿)。FileHub 按这个批次号把多张图归到一起。

**annexNum 命名约定**(避免冲突):

| 业务场景 | 命名模板 | 示例 |
|---|---|---|
| 店铺照片 | `shop_photos_{shopId}_{timestamp}` | `shop_photos_20001_1689300000000` |
| 商品图片 | `product_{shopId}_{productId}` | `product_20001_50001` |
| 评价图片 | `review_{accountId}_{timestamp}` | `review_100001_1689300000000` |
| 入驻证明材料 | `settle_{accountId}_{timestamp}` | `settle_100001_1689300000000` |

**上传 API**:

```http
POST /yg-component/filehub/tbFileRelation/upload
satoken: <token>
Content-Type: multipart/form-data

# Form 字段(FileUploadArgs):
annexNum: shop_photos_20001_1689300000000    # 必填,前端生成
fileName: 店铺主图.jpg                        # 可选,不传用原始文件名
storeWay: oss                                 # 可选,不传用系统默认(oss/local/minio)
bucket:                                       # 可选,不传用默认桶

# 文件二进制:
file: <binary>
```

**响应**(`R<TbFileRelation>`):

```json
{
  "code": 0,
  "msg": "上传文件成功!",
  "data": {
    "id": 90001,
    "fileName": "店铺主图.jpg",
    "fileNewName": "2026/07/10/uuid.jpg",
    "contentType": "image/jpeg",
    "fileType": "jpg",
    "fileSize": 234567,
    "annexNum": "shop_photos_20001_1689300000000",
    "fileUrl": "https://oss.../2026/07/10/uuid.jpg",
    "storeWay": "oss",
    "topFlag": "0"
  }
}
```

**多张图**:同一 `annexNum` 循环调多次 upload 即可,FileHub 自动归到同一批次下。

#### Step 1 替代方案:Base64 批量上传(适用于小程序 wx.chooseImage 拿到 base64 的场景)

```http
POST /yg-component/filehub/tbFileRelation/uploadByBase64
Content-Type: application/json

[
  { "fileContent": "<base64 string>", "fileName": "1.jpg", "annexNum": "shop_photos_xxx", "storeWay": "oss" },
  { "fileContent": "<base64 string>", "fileName": "2.jpg", "annexNum": "shop_photos_xxx", "storeWay": "oss" }
]
```

响应:`R<List<TbFileRelation>>`,一次返回多个文件元数据。

#### Step 2: 业务接口携带 annexNum

```http
POST /api/shop/manage/update
{
  "shopPhotosAnnexNum": "shop_photos_20001_1689300000000",
  ...
}
```

后端按 `annexNum` 调 `RemoteFileService.queryByAnnexNum()` 反查 FileHub 得到 URL 列表,在响应里返回 `shopPhotoUrls: ["url1", "url2"]`。

#### 附录:FileHub 完整 API 列表

| 方法 | 路径 | 用途 |
|---|---|---|
| POST | `/yg-component/filehub/tbFileRelation/upload` | 单文件上传(multipart) |
| POST | `/yg-component/filehub/tbFileRelation/uploadByBase64` | 批量 base64 上传 |
| GET  | `/yg-component/filehub/tbFileRelation/queryByAnnexNum?annexNum=xxx` | 按批次号查文件列表 |
| POST | `/yg-component/filehub/tbFileRelation/queryByAnnexNumList` | 批量按批次号查(body 传 List<String>) |
| POST | `/yg-component/filehub/tbFileRelation/download?id=xxx` | 下载文件(返回 byte[]) |
| POST | `/yg-component/filehub/tbFileRelation/delete?id=xxx` | 删除文件 |
| POST | `/yg-component/filehub/tbFileRelation/setTop?id=xxx` | 置顶 |
| POST | `/yg-component/filehub/tbFileRelation/getByCondition` | 按条件查(body 传 TbFileRelation) |

**注**:`/yg-component` 是 FileHub 服务在 Nacos 注册的服务名路径前缀,网关按此路由。

---

## 三、shop 域接口

### 3.1 商家入驻 `ShopSettleController`

#### 3.1.1 POST `/api/shop/settle/create` — 提交入驻申请

**鉴权**:需要登录

**Request Body** (`ShopSettleCreateRequest`):

```json
{
  "shopImageAnnexNums": ["shop_photos_10001_1689300000000", "shop_photos_10001_1689300000001"],
  "shopName": "张三便利店",
  "categoryId": 1001,
  "address": {
    "province": "江苏省",
    "city": "南京市",
    "district": "玄武区",
    "street": "锁金村街道",
    "detailAddress": "XX 路 XX 号",
    "longitude": 118.810854,
    "latitude": 32.061758
  },
  "businessHours": {
    "days": [
      { "weekDay": 1, "isAllDay": false, "timeSlots": [{"start":"09:00","end":"12:00"},{"start":"14:00","end":"18:00"}] },
      { "weekDay": 2, "isAllDay": true, "timeSlots": [] }
    ]
  },
  "contactName": "张三",
  "contactPhone": "13800138000",
  "description": "社区便利店",
  "proofMaterials": [
    { "type": "image", "annexNum": "license_10001_1689300000002", "originalName": "营业执照.jpg", "extension": "jpg" }
  ]
}
```

**字段说明**:

| 字段 | 类型 | 必填 | 校验规则 |
|---|---|---|---|
| `shopImageAnnexNums` | List<String> | 是 | 1-5 个 annex_num(FileHub 上传后返回) |
| `shopName` | String | 是 | ≤ 60 字符 |
| `categoryId` | Long | 是 | 来自 `/api/shop/category/list` |
| `address` | AddressDTO | 是 | 经纬度必填 |
| `businessHours` | BusinessHoursDTO | 是 | 至少 1 天配置 |
| `contactName` | String | 是 | 2-20 中英文字符 |
| `contactPhone` | String | 是 | 手机 `^1[3-9]\d{9}$` 或座机 `xxx-xxxxxxx` |
| `description` | String | 否 | ≤ 200 字符 |
| `proofMaterials` | List<ProofMaterialDTO> | 是 | 至少 1 个;每项 `annexNum` 必填(≤64 字符) |

**Response** (`Result<Long>`):新建的 settleId

**错误码**: `50101`(并发锁)/ `50103`(状态非法)

---

#### 3.1.2 POST `/api/shop/settle/resubmit` — 驳回后重新提交

Request Body 同 3.1.1。仅在最新状态为"驳回"时可调,否则抛 `50103`。

---

#### 3.1.3 GET `/api/shop/settle/status` — 查最新一条申请

**Response** (`ShopSettleResponse`):

```json
{
  "code": 0,
  "data": {
    "id": 10001,
    "shopName": "张三便利店",
    "settleStatus": 1,
    "settleReason": "审核通过",
    "shopId": 20001,
    "createTime": "2026-07-10 14:30:00"
  }
}
```

| settleStatus | 含义 |
|---|---|
| 0 | 待审核 |
| 1 | 已通过(`shopId` 此时返回) |
| 2 | 未通过(看 `settleReason`) |

---

#### 3.1.4 GET `/api/shop/settle/detail?id=xxx` — 申请详情

**Response** (`ShopSettleDetailResponse`):基础字段同 3.1.1 Request,但图片字段是 Service 兑换后的 URL:

```json
{
  "code": 0,
  "data": {
    "id": 10001,
    "applicantAccountId": 100,
    "shopName": "张三便利店",
    "categoryId": 1001,
    "shopImageUrls": ["https://filehub.../1.jpg", "https://filehub.../2.jpg"],
    "proofMaterials": [
      { "type": "image", "url": "https://filehub.../license.jpg", "originalName": "营业执照.jpg", "extension": "jpg" }
    ],
    "address": { ... },
    "businessHours": { ... },
    "contactName": "张三",
    "contactPhone": "13800138000",
    "description": "社区便利店",
    "settleStatus": 1,
    "rejectReason": null,
    "shopId": 20001,
    "createTime": "2026-07-10 14:30:00",
    "updateTime": "2026-07-11 09:00:00"
  }
}
```

> 注:Response 侧 `shopImageUrls`(List<String>)和 `proofMaterials[].url` 都是 Service 批量调 FileHub 兑换后的可访问 URL;annex_num 原值不暴露给前端。

---

#### 3.1.5 POST `/api/shop/settle/approve` — P 端审核通过

**鉴权**:P 端管理员

**Request Body** (`ShopSettleApproveRequest`):

```json
{ "settleId": 10001, "reason": "材料齐全" }
```

**Response**:新建的 `shopId`

**副作用**:自动创建 `business_shop_info` + 展开营业时间到 `business_shop_business_hour`

---

#### 3.1.6 POST `/api/shop/settle/reject` — P 端驳回

**Request Body** (`ShopSettleRejectRequest`):

```json
{ "settleId": 10001, "reason": "营业执照不清楚" }
```

---

### 3.2 店铺主域 `ShopManageController`

#### 3.2.1 GET `/api/shop/detail?shopId=xxx` — C 端店铺详情

**副作用**:每次调用 `view_count` 原子 +1,写 `shop_view_log`

**Query 参数**:

| 参数 | 必填 | 说明 |
|---|---|---|
| `shopId` | 是 | 店铺 ID |
| `longitude` | 否 | 当前用户经度;与 `latitude` 必须同时传或同时不传 |
| `latitude` | 否 | 当前用户纬度;携带时响应里会填充 `distanceMeters` 等定位字段 |

**Response** (`ShopDetailResponse`):

```json
{
  "code": 0,
  "data": {
    "shopId": "20001",
    "shopName": "张三便利店",
    "categoryId": "1001",
    "categoryName": "便利店",
    "shopPhotoUrls": ["https://oss.../1.jpg", "https://oss.../2.jpg"],
    "avgScore": 4.5,
    "reviewCount": 12,
    "favoriteCount": 38,
    "viewCount": 1025,
    "province": "江苏省",
    "city": "南京市",
    "district": "玄武区",
    "detailAddress": "XX 路 XX 号",
    "longitude": 118.810854,
    "latitude": 32.061758,
    "contactPerson": "张三",
    "shopPhone": "025-12345678",
    "description": "社区便利店",
    "businessHours": { "days": [...] },
    "serviceFacilities": ["WiFi", "停车位", "支付宝"],
    "isFavorite": true,
    "distanceMeters": 850,
    "distanceText": "850m",
    "walkMinutes": 14,
    "walkTimeText": "约 14 分钟"
  }
}
```

**字段说明**:

| 字段 | 类型 | 说明 |
|---|---|---|
| `shopId` / `categoryId` | String | **全局所有 Long 字段以 String 序列化**(避免雪花 ID 在 JS 里精度丢失,见 §2.5)。前端直接当字符串透传,不要做数学运算 |
| `shopPhotoUrls` | List\<String\> | 后端按 `annexNum` 反查 FileHub 得到 URL 列表(V1.13 改名,原 `shopPhotos`) |
| `businessHours` | Object | 营业时间结构 `{days:[{weekDay,isAllDay,timeSlots:[{start,end}]}]}`;无配置时 `days=[]` |
| `serviceFacilities` | List\<String\> | `service_facilities` JSON 数组解析;脏数据降级为 null |
| `isFavorite` | Boolean | 登录用户回填真实状态;游客(未登录)恒为 false |
| `viewCount` | Integer | **本次浏览后**的累计值(接口副作用 +1 已计入) |
| `distanceMeters` / `distanceText` | Integer / String | 直线距离(米)与展示文本"850m" / "1.2km";未传定位时为 null |
| `walkMinutes` / `walkTimeText` | Integer / String | 按"直线距离 ÷ 60 m/min"估算(成人步速叠加城市路网弯曲系数);仅作参考,真实导航请前端调地图 SDK |

**详情页商品列表加载策略(2026-07-17 决策)**:详情接口**不内嵌**商品列表,前端并发调 [`/api/shop/product/list`](#343-get-apishopproductlistshopidxxxstatus1--商品列表cb-共用)。理由:
- 商品接口已就绪且批量回填图片 URL,无需重复实现
- 详情响应保持精简,缓存失效粒度更细(店铺信息 vs 商品列表各自独立)
- 商品列表未来可能加分页/排序,独立接口天然支持
- 现代 SPA 一次并发起两个请求,首屏时间几乎无差

---

#### 3.2.2 POST `/api/shop/manage/update` — B 端编辑店铺信息

**鉴权**:仅 owner 可调,Service 层 `assertOwner` 校验

**Request Body** (`ShopManageUpdateRequest`):

```json
{
  "shopId": 20001,
  "version": 3,
  "shopName": "张三便利店(新)",
  "categoryId": 1001,
  "shopPhotosAnnexNum": "shop_photos_20001_1689300000000",
  "province": "江苏省",
  "city": "南京市",
  "district": "玄武区",
  "detailAddress": "XX 路 XX 号",
  "longitude": 118.810854,
  "latitude": 32.061758,
  "contactPerson": "张三",
  "shopPhone": "025-12345678",
  "description": "更新后描述",
  "businessHours": "{\"days\":[...]}",
  "serviceFacilities": ["WiFi", "停车位"]
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `version` | 是 | 乐观锁版本号;从最近一次 detail 响应或上次 update 响应拿 |
| `shopPhotosAnnexNum` | 否 | FileHub 上传后得到的批次号(≤ 64 字符) |
| `businessHours` | — | JSON 字符串(原样回传 detail 拿到的 businessHours JSON) |

**错误码**:`50202`(version 冲突,需刷新重试)/ `50204`(非 owner)

---

#### 3.2.3 GET `/api/shop/b/dashboard?shopId=xxx` — B 端 Dashboard 聚合

**Response** (`ShopDashboardResponse`):

```json
{
  "code": 0,
  "data": {
    "shopId": 20001,
    "shopName": "张三便利店",
    "avgScore": 4.5,
    "reviewCount": 12,
    "totalViewCount": 1024,
    "todayViewCount": 56,
    "yesterdayViewCount": 48,
    "favoriteCount": 38,
    "todayNewFavorite": 3,
    "todayNewReview": 1,
    "recentReviews": [
      { "reviewId": 30001, "nickname": "1**", "score": 5.0, "content": "很好", "createTime": "2026-07-10 10:00:00" }
    ]
  }
}
```

---

### 3.3 店铺分类 `ShopCategoryController`

> ⚠️ V1.8 破坏性变更:删除 `GET /api/shop/category/list`(无消费方),C 端分类读取统一走 `/tree`。

#### 3.3.1 GET `/api/shop/category/tree` — 完整分类树(C 端只读)

**使用场景**:小程序地图首页"按分类筛选"控件 / 商户入驻分类选择器。后端按 `categorySort DESC, id ASC` 排序,内存递归组树;`del_flag=1` 与跨租户的分类自动过滤。Service 层末尾会调 FileHub 批量把 `category_icon` 与 `map_point_icon`(annex_num)统一兑换为 URL(一次 Feign 调用)。

**Response**: `List<ShopCategoryTreeNode>`,字段:

```json
{
  "code": 0,
  "data": [
    {
      "id": 1001,
      "categoryName": "便民零售",
      "parentId": 0,
      "categoryLevel": 1,
      "categoryIconUrl": "https://filehub.../cat-retail.png",
      "mapPointIconUrl": "https://filehub.../map-retail.png",
      "description": "便利店、超市等",
      "categorySort": 10,
      "children": [
        {
          "id": 2001,
          "categoryName": "24小时便利店",
          "parentId": 1001,
          "categoryLevel": 2,
          "categoryIconUrl": "https://filehub.../cat-24h.png",
          "mapPointIconUrl": "https://filehub.../map-24h.png",
          "description": null,
          "categorySort": 5,
          "children": []
        }
      ]
    }
  ]
}
```

| 字段 | 类型 | 说明 |
|---|---|---|
| `id` | Long | 分类 ID,二级分类 ID 可直接作为 `/api/location/nearby/shop/page` 的 `categoryIds` 元素 |
| `categoryName` | String | 分类名 |
| `parentId` | Long | 0=一级分类根 |
| `categoryLevel` | Integer | 1=一级,2=二级(支持多级,实际数据通常两层) |
| `categoryIconUrl` | String | **分类图标 URL**(Service 自动用 annex_num 调 FileHub 兑换);用于分类选择器/管理 UI;未配置或 FileHub 不可达时为 null |
| `mapPointIconUrl` | String | **地图点位图标 URL**(V1.12 新增,源 `map_point_icon` annex_num);用于地图落点 marker,与 `categoryIconUrl` 独立配置;未配置时为 null |
| `description` | String | 分类描述,可能为 null |
| `categorySort` | Integer | 排序权重,DESC |
| `children` | List | 子分类,无子节点时为 `[]` |

> **小程序用法**:树状勾选时,把叶子节点(通常 `categoryLevel=2`)的 `id` 收集到数组,直接传给 `/api/location/nearby/shop/page` 的 `categoryIds` 即可多选过滤。
> 与 P 端 `POST /api/admin/shop/category/tree` 复用同一份组树逻辑,字段完全一致。
> **图标上传流程**:P 端管理员在「分类管理」页点击上传图标 → 前端调 FileHub `/filehub/tbFileRelation/upload` 拿到 `annex_num` → 分别提交到 `/api/admin/shop/category/create` 的 `categoryIconAnnexNum`(分类图标)与 `mapPointIconAnnexNum`(地图点位图标)字段;两类图标独立上传,互不影响。

---

### 3.4 店铺商品 `ShopProductController`

#### 3.4.1 POST `/api/shop/product/create` — 创建商品

**鉴权**:仅 owner

**Request Body** (`ShopProductCreateRequest`):

```json
{
  "shopId": 20001,
  "productName": "矿泉水",
  "productType": 0,
  "sellPrice": 2.00,
  "productImagesAnnexNum": "product_20001_001",
  "description": "550ml 农夫山泉"
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `productType` | 否 | 0=商品(默认)/ 1=服务 |
| `sellPrice` | 是 | ≥ 0,BigDecimal |
| `productImagesAnnexNum` | 否 | FileHub 批次号 |

**Response**: `Long` productId。新建默认 `productStatus=0`(下架),需手动调 `/status/update`。

---

#### 3.4.2 POST `/api/shop/product/update` — 编辑商品

**Request Body** (`ShopProductUpdateRequest`):

```json
{
  "productId": 50001,
  "productName": "矿泉水(新)",
  "productType": 0,
  "sellPrice": 2.50,
  "productImagesAnnexNum": "product_20001_001_v2",
  "description": "550ml 农夫山泉(新包装)"
}
```

---

#### 3.4.3 GET `/api/shop/product/list?shopId=xxx&status=1` — 商品列表(C/B 共用)

| 参数 | 必填 | 说明 |
|---|---|---|
| `shopId` | 是 | — |
| `status` | 否 | 0=下架 / 1=上架;**不传默认 1(只看上架)**,适配 C 端详情页场景。B 端管理后台显式传 0/1 切换 tab |

**Response** (`List<ShopProductResponse>`):

```json
{
  "code": 0,
  "data": [
    {
      "productId": "50001",
      "shopId": "20001",
      "shopName": "张三便利店",
      "productName": "矿泉水",
      "productType": 0,
      "sellPrice": 2.00,
      "productImageUrls": ["https://oss.../1.jpg"],
      "description": "550ml 农夫山泉",
      "productStatus": 1,
      "createTime": "2026-07-10 10:00:00",
      "updateTime": "2026-07-10 10:00:00"
    }
  ]
}
```

**C 端详情页调用建议**(2026-07-17):详情接口并发触发,无需等待详情返回;

```javascript
// 进入详情页并发起两个请求
const [detail, products] = await Promise.all([
  fetch(`/api/shop/detail?shopId=${shopId}&longitude=${lng}&latitude=${lat}`),
  fetch(`/api/shop/product/list?shopId=${shopId}`)  // status 默认 1,只看上架
]);
```

---

#### 3.4.4 POST `/api/shop/product/status/update?productId=xxx&status=1` — 上下架

| 参数 | 值 |
|---|---|
| `status` | 0=下架 / 1=上架 |

幂等:同状态调多次不报错。

---

#### 3.4.5 POST `/api/shop/product/delete?productId=xxx` — 删除商品

逻辑删除(del_flag=1),不物理删。

---

### 3.5 店铺评价 `ShopReviewController`

#### 3.5.1 POST `/api/shop/review/create` — C 端创建评价

**鉴权**:登录用户

**Request Body** (`ShopReviewCreateRequest`):

```json
{
  "shopId": 20001,
  "score": 4.5,
  "content": "服务很好,推荐!",
  "reviewImagesAnnexNum": "review_30001_001",
  "isAnonymous": 0
}
```

| 字段 | 必填 | 校验 |
|---|---|---|
| `score` | 是 | [1.0, 5.0],精度 0.5 |
| `content` | 否 | ≤ 400 字符(约 200 汉字) |
| `reviewImagesAnnexNum` | 否 | FileHub 批次号 |
| `isAnonymous` | 否 | 0=否(默认)/ 1=是 |

**业务规则**:同账号同店铺只能评一次,违反抛 `50401`。

**副作用**:自动重算 `shop_info.avg_score / review_count`。

---

#### 3.5.2 POST `/api/shop/review/list` — C 端评价列表(按店铺)

**Request Body** (`ShopReviewListRequest`):

```json
{
  "shopId": 20001,
  "sortBy": "newest",
  "current": 1,
  "size": 10
}
```

| `sortBy` | 排序 |
|---|---|
| `newest`(默认) | 创建时间倒序 |
| `score_desc` | 评分降序 |
| `score_asc`  | 评分升序 |

**Response** (`PageResult<ShopReviewListResponse>`):

```json
{
  "code": 0,
  "data": {
    "records": [
      {
        "id": 30001,
        "score": 4.5,
        "content": "服务很好",
        "reviewImageUrls": ["https://oss.../r1.jpg"],
        "isAnonymous": 0,
        "nickname": "张三",
        "avatarUrl": "https://oss.../avatar.jpg",
        "replyContent": "谢谢支持",
        "replyTime": "2026-07-10 11:00:00",
        "createTime": "2026-07-10 10:00:00"
      }
    ],
    "total": 12, "current": 1, "size": 10, "pages": 2
  }
}
```

**注**:匿名评价的 `nickname` 已脱敏(取首字+`**`),`avatarUrl` 为 null。

---

#### 3.5.3 POST `/api/shop/review/my/list` — 我的评价

**Request Body** (`ShopReviewMyListRequest`):

```json
{ "current": 1, "size": 10 }
```

**Response** (`PageResult<ShopReviewMyResponse>`):含 `shopName` 冗余字段

---

#### 3.5.4 POST `/api/shop/review/withdraw?reviewId=xxx` — C 端撤回自己的评价

**鉴权**:登录,仅评价作者本人可撤回

**业务规则**:
- `reviewId` 评价必须存在,且 `del_flag=0`
- 调用者必须是评价作者(`currentAccountId == review.account_id`),否则抛 `50407`
- 商家**已回复**的评价不可撤回(`reply_content is not null`),否则抛 `50408`

**副作用**:
1. 逻辑删除评价(`del_flag=1`)
2. 自动重算 `shop_info.avg_score / review_count`
3. best-effort 清理 FileHub 评价图片(失败不阻塞,产生孤儿文件可接受)

**错误码**:

| code | 场景 |
|---|---|
| `50402` | 评价不存在 |
| `50406` | 评价已被隐藏 |
| `50407` | 仅评价作者可撤回 |
| `50408` | 商家已回复的评价不可撤回 |

---

#### 3.5.5 POST `/api/shop/review/b/list` — B 端评价列表(owner 视角)

**Request Body** (`ShopReviewBListRequest`):

```json
{ "shopId": 20001, "current": 1, "size": 10 }
```

**特殊**:B 端视角匿名评价也展示**真实昵称**。

---

#### 3.5.6 POST `/api/shop/review/b/reply` — B 端回复评价

**鉴权**:仅店铺 owner

**Request Body** (`ShopReviewReplyRequest`):

```json
{ "reviewId": 30001, "replyContent": "感谢您的支持!" }
```

| 字段 | 校验 |
|---|---|
| `replyContent` | 必填,≤ 200 字符 |

**业务规则**:CAS 防重,已回复过的评价抛 `50403`。

---

#### 3.5.7 POST `/api/shop/review/p/page` — P 端评价管理

**Request Body** (`ShopReviewPListRequest`):

```json
{ "shopId": null, "current": 1, "size": 10 }
```

`shopId=null` 表示查全平台。

**Response** (`PageResult<ShopReviewPListResponse>`):含 `accountId`(P 端管理用),不脱敏。

---

#### 3.5.8 POST `/api/shop/review/p/hide?reviewId=xxx` — P 端隐藏评价

**副作用**:重算 `shop_info.avg_score / review_count`

---

### 3.6 店铺收藏 `ShopFavoriteController`

#### 3.6.1 POST `/api/shop/favorite/add?shopId=xxx` — 添加收藏

**鉴权**:登录

**幂等**:同账号同店铺重复调,返回成功(uk 兜底)。

**副作用**:`shop_info.favorite_count` 原子 +1。

---

#### 3.6.2 POST `/api/shop/favorite/cancel?shopId=xxx` — 取消收藏

**副作用**:`favorite_count` 原子 -1。

---

#### 3.6.3 GET `/api/shop/favorite/check?shopId=xxx` — 是否已收藏

**Response**: `Boolean`

---

#### 3.6.4 GET `/api/shop/favorite/my` — 我的收藏列表(分页)

**鉴权**:登录

**Query 参数**:

| 字段 | 类型 | 必填 | 默认 | 说明 |
|---|---|---|---|---|
| `current` | Integer | 否 | 1 | 页码,≥ 1 |
| `size` | Integer | 否 | 10 | 每页条数,1-50 |
| `longitude` | Double | 否 | — | 当前定位经度,[-180, 180];必须与 `latitude` 同时提供 |
| `latitude` | Double | 否 | — | 当前定位纬度,[-90, 90];必须与 `longitude` 同时提供 |
| `categoryId` | Long | 否 | — | 店铺分类过滤(单值,向后兼容);传一级分类(`categoryLevel=1`)自动展开到其**全部二级分类**;传二级分类则精确匹配;**`categoryIds` 非空时此项被忽略** |
| `categoryIds` | Long[] | 否 | — | 店铺分类过滤(多选,最多 50 个);非空时**优先于 `categoryId`**,直接 IN 查询不展开(前端如需 L1 展开,请自行展开为 L2 列表后传入);为空/null 时回退到 `categoryId` 原逻辑 |
| `sortBy` | String | 否 | `favorite_time` | 排序规则:`favorite_time`(按收藏时间倒序) / `distance`(按直线距离由近及远,需同时提供定位);取值非法返回 400 `SHOP_PARAM_INVALID` |

> 定位参数说明:`longitude`/`latitude` **必须同时 null 或同时非 null**,只传其一返回 400 `SHOP_PARAM_INVALID`。未授权定位时不传,响应中 `distance` 为 null,其余字段正常返回。
>
> 排序与过滤说明:
> - `sortBy=distance` 但未提供定位 → 400 `SHOP_PARAM_INVALID`("按距离排序必须提供 longitude/latitude")
> - `sortBy=distance` 为避免极端用户(数千收藏)下内存排序退化,仅取**最近 1000 条收藏**参与排序;触达上限后端打 warn 日志,前端无需特殊处理,`data.total` 上限即 1000
> - `categoryId` 与 `sortBy` 可组合使用,例如"只看 L1 分类下的、距离最近的店铺"
> - `categoryIds` 多选过滤优先于 `categoryId`;同时传时 `categoryId` 被忽略,以 `categoryIds` 为准;`categoryIds` 不做 L1→L2 展开(与 `POST /api/location/nearby/shop/page` 行为一致)

**Response** (`PageResult<ShopFavoriteResponse>`):

```json
{
  "code": 0,
  "data": {
    "records": [
      {
        "favoriteId": 40001,
        "shopId": 20001,
        "shopName": "张三便利店",
        "createTime": "2026-07-10 10:00:00",
        "shopCoverUrl": "https://filehub.example.com/xxx/cover.jpg",
        "businessHours": ["09:00-12:00", "14:00-18:00"],
        "avgScore": 4.7,
        "reviewCount": 38,
        "longitude": 116.404,
        "latitude": 39.915,
        "province": "北京市",
        "city": "北京市",
        "district": "东城区",
        "detailAddress": "XX路XX号",
        "distance": "1.2km"
      }
    ],
    "total": 35,
    "current": 1,
    "size": 10,
    "pages": 4
  }
}
```

**字段说明**:

| 字段 | 类型 | 说明 |
|---|---|---|
| `favoriteId` | Long | 收藏记录 ID(取消收藏时用) |
| `shopId` | Long | 店铺 ID |
| `shopName` | String | 店铺名称;店铺被软删时可能为 null |
| `createTime` | String | 收藏时间(yyyy-MM-dd HH:mm:ss, GMT+8) |
| `shopCoverUrl` | String | 店铺封面图 URL(FileHub 取首张);无图时为 null |
| `businessHours` | List\<String\> | 当日营业时段,如 `["09:00-12:00","14:00-18:00"]` 或 `["全天 24 小时"]`;无配置时为空数组 `[]` |
| `avgScore` | BigDecimal | 平均评分 |
| `reviewCount` | Integer | 评价数 |
| `longitude`/`latitude` | BigDecimal | 店铺坐标 |
| `province`/`city`/`district`/`detailAddress` | String | 行政区划 + 详细地址 |
| `distance` | String | 直线距离文本(`< 1000m` → `"256m"`,`≥ 1000m` → `"1.2km"`);**未携带定位参数时为 null** |

**curl 示例**:

```bash
# 默认:按收藏时间倒序
curl 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/shop/favorite/my?current=1&size=10' \
  -H 'satoken: <登录后获取的 token>'

# 带定位(用于"距离我多远"展示)
curl 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/shop/favorite/my?current=1&size=10&longitude=116.404&latitude=39.915' \
  -H 'satoken: <登录后获取的 token>'

# 按一级分类过滤(自动包含其全部二级分类下的店铺)
curl 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/shop/favorite/my?current=1&size=10&categoryId=100' \
  -H 'satoken: <登录后获取的 token>'

# 多选分类过滤(categoryIds 优先,直接 IN 不展开)
curl 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/shop/favorite/my?current=1&size=10&categoryIds=200,201,205' \
  -H 'satoken: <登录后获取的 token>'

# 按距离排序(必须同时提供定位)
curl 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/shop/favorite/my?current=1&size=10&sortBy=distance&longitude=116.404&latitude=39.915' \
  -H 'satoken: <登录后获取的 token>'

# 组合:只看某一级分类下、距离最近的店铺
curl 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/shop/favorite/my?current=1&size=10&categoryId=100&sortBy=distance&longitude=116.404&latitude=39.915' \
  -H 'satoken: <登录后获取的 token>'
```

**前端交互建议**:
- 列表卡片需展示:封面图 + 店铺名 + 评分(星星 + 分数) + 当日营业时段(多条用 `、`拼接) + 距离(仅登录且授权定位时) + 地址
- 距离字段建议前端判断 `distance != null` 再渲染,避免显示 "null"
- 营业时间 `businessHours` 为空数组时显示"营业时间详见店铺"
- 翻页用 `current` + `size`,默认 10 条/页,与全局分页约定(2.3/2.4)一致
- 顶部筛选区建议提供:分类筛选(支持多选 chip/下拉,选项来自 `/api/shop/category/tree`) + 排序切换(收藏时间/距离);多选时用 `categoryIds=id1,id2,...`(最多 50 个),前端自行把 L1 展开为 L2 列表后传入;选"距离"时若未授权定位,前端先 `wx.getLocation()` 拿坐标再请求
- `sortBy=distance` 场景下 `data.total` 上限为 1000,前端渲染分页器以实际 `total` 为准(若用户收藏超过 1000,后端已截断,前端无需提示)

**⚠️ 历史破坏性变更**:
- (V1.6, 2026-07-15)原 `List<ShopFavoriteResponse>` → `PageResult<ShopFavoriteResponse>`,前端需从 `data.records` 取数组、用 `data.total` 渲染分页器;列表项追加 9 个字段(向后兼容,旧字段 `favoriteId/shopId/shopName/createTime` 不变)
- (V1.9, 2026-07-15)新增 `categoryId` / `sortBy` 两个**可选**参数,**向后兼容**,旧前端不传仍按 V1.6 行为(收藏时间倒序、不按分类过滤)
- (V1.10, 2026-07-15)新增 `categoryIds` **可选**多选参数(最多 50 个),非空时优先于 `categoryId`、直接 IN 不展开;**向后兼容**

---

### 3.7 店铺分享 `ShopShareController`

#### 3.7.1 POST `/api/shop/share/report?shopId=xxx` — 上报分享

**鉴权**:登录

**Response**: `Boolean` —— `true` 计入分享数,`false` 表示 24h 内已分享过(幂等返回,不报错)

**副作用**:`shop_info.share_count` 原子 +1(每个用户每天最多计 1 次)。

**前端调用时机**:用户点击分享按钮触发 `wx.shareAppMessage()` 时同步调本接口。

---

### 3.8 店铺标签 `ShopTagController`

#### 3.8.1 GET `/api/shop/tag/listByShop?shopId=xxx` — 店铺标签列表

**Response**: `List<ShopTagDO>`,字段:`id / shopId / tagId / tagName`

---

#### 3.8.2 POST `/api/shop/tag/batchBind` — 批量绑定标签(覆盖式)

**鉴权**:仅 owner

**Request Body** (`ShopTagBatchBindRequest`):

```json
{ "shopId": 20001, "tagIds": [6001, 6002, 6003] }
```

**语义**:覆盖式 —— 先删除该 shopId 所有绑定,再批量插入。

---

#### 3.8.3 GET `/api/shop/tag/templates` — 标签模板列表

**Response**: `List<ShopTagTemplateDO>`,字段:`id / tagName / tagIconUrl / tagSort`

> `tagIconUrl`:标签图标 URL(DB 列 `tag_icon`,URL 直存;V1.13 改名,原 Java 字段 `tagIcon`)

---

## 四、location 域接口

### 4.1 POST `/api/location/reverse/geo` — 逆地址解析

**Request Body** (`ReverseGeoRequest`):

```json
{ "longitude": 118.810854, "latitude": 32.061758 }
```

**Response** (`LocationResponse`):

```json
{
  "code": 0,
  "data": {
    "province": "江苏省",
    "city": "南京市",
    "district": "玄武区",
    "street": "锁金村街道",
    "streetNumber": "10 号",
    "fullAddress": "江苏省南京市玄武区锁金村街道 10 号",
    "longitude": 118.810854,
    "latitude": 32.061758
  }
}
```

**缓存**:后端 Redis 缓存 30 分钟(精度 0.001°),同位置不重复调腾讯 API。

**错误码**:`51002`(地址解析失败)/ `51004`(地图服务调用失败,通常是 key 未配)

---

### 4.2 POST `/api/location/nearby/shop/page` — 范围搜索(核心)

**Request Body** (`NearbyShopQueryRequest`):

```json
{
  "longitude": 118.810854,
  "latitude": 32.061758,
  "radius": 1000,
  "categoryId": 1001,
  "categoryIds": [2001, 2002, 2003],
  "keyword": "便利店",
  "current": 1,
  "size": 10
}
```

| 字段 | 默认 | 限制 | 说明 |
|---|---|---|---|
| `longitude/latitude` | — | 必填 | 用户当前位置 |
| `radius` | 1000 | [50, 2000] 米 | 搜索半径 |
| `categoryId` | null | — | 单值,向后兼容;null=全部;一级分类自动展开到二级 |
| `categoryIds` | null | ≤ 50 个 | **二级分类 ID 列表**;非空时优先于 `categoryId`,直接 IN 查询不展开;为空回退到 `categoryId` 逻辑 |
| `keyword` | null | ≤ 40 字符 | 模糊匹配 shopName |
| `size` | 10 | ≤ 50 | 每页条数 |

**Response** (`PageResult<ShopMapResponse>`):

```json
{
  "code": 0,
  "data": {
    "records": [
      {
        "shopId": 20001,
        "shopName": "张三便利店",
        "avgScore": 4.5,
        "reviewCount": 12,
        "description": "社区便利店",
        "detailAddress": "XX 路 XX 号",
        "longitude": 118.810854,
        "latitude": 32.061758,
        "shopPhone": "025-12345678",
        "contactPhone": "13800138000",
        "walkingDistance": 256,
        "walkingDuration": 3,
        "distanceText": "256m",
        "durationText": "3 分钟",
        "businessHours": ["09:00-21:00"],
        "isFavorited": true,
        "shopCoverUrl": "https://oss.../cover.jpg",
        "categoryRootId": 1001,
        "categoryRootName": "便民零售",
        "categoryRootIconUrl": "https://oss.../map-retail.png",
        "categoryId": 2003,
        "categoryName": "24小时便利店",
        "categoryIconUrl": "https://oss.../map-24h-store.png"
      }
    ],
    "total": 8, "current": 1, "size": 10, "pages": 1
  }
}
```

| 字段 | 类型 | 说明 |
|---|---|---|
| `categoryRootId` | Long | **一级分类 ID**,前端据此切换点位图标/颜色风格 |
| `categoryRootName` | String | 一级分类名称,可用于图例 / 弹窗标题 |
| `categoryRootIconUrl` | String | **一级分类地图点位图标 URL**(V1.12 起数据源改为 `map_point_icon` annex_num,Service 自动调 FileHub 兑换);用于地图 marker 图标;未配置或 FileHub 不可达时为 null |
| `categoryId` | Long | 店铺当前所属分类 ID(业务上通常为二级) |
| `categoryName` | String | 店铺当前所属分类名称 |
| `categoryIconUrl` | String | **店铺当前所属分类地图点位图标 URL**(V1.12 起数据源改为 `map_point_icon`,与一级分类共用同一份批量 Feign 兑换);用于地图卡片/弹窗图标 |

> 一级分类由后端根据店铺 `categoryId` 自动向上追溯(parentId=0 即自身),前端无需再判断层级。店铺未配置分类时六个字段均为 null。图标 URL 来源:P 端分类管理上传到 FileHub 的**地图点位图标**(`mapPointIconAnnexNum`),见 12.2;注意与分类管理 UI 用的分类图标(`categoryIconAnnexNum`)是两个独立字段。
> **V1.12 语义切换提示**:旧版前端若把这两个字段当"分类图标"用,行为会从分类图标变为地图点位图标;前端无需改字段名,但需保证 P 端分类管理上传了专用的地图点位图标,否则 marker 将回退为 null。

**算法**:MySQL 矩形粗筛(BoundingBox) → 腾讯地图批量步行距离 → 过滤超 radius + 按距离升序 + 分页 → 批量回填收藏/营业时间/首图/一级分类。

**降级**:腾讯 API 部分失败时跳过失败项,返回可用结果;全部失败抛 `51004`。

---

### 4.3 POST `/api/location/search/shop/page` — 关键词搜索

**Request Body** (`ShopSearchRequest`):

```json
{
  "longitude": 118.810854,
  "latitude": 32.061758,
  "keyword": "便利店",
  "current": 1,
  "size": 10
}
```

固定 `radius=2000m`,其余逻辑同 4.2。Response 中 `categoryRootIconUrl` / `categoryIconUrl` 同样取自分类的**地图点位图标** `map_point_icon`(V1.12)。

---

### 4.4 POST `/api/location/walking/distance` — 单店铺步行距离

**用途**:用户在地图点商家卡 → 点"步行导航"按钮

**Request Body** (`WalkingDistanceRequest`):

```json
{
  "fromLng": 118.810854,
  "fromLat": 32.061758,
  "toLng": 118.812345,
  "toLat": 32.062345
}
```

**Response** (`WalkingDistanceResponse`):

```json
{
  "code": 0,
  "data": {
    "walkingDistance": 256,
    "walkingDuration": 180,
    "distanceText": "256m",
    "durationText": "3 分钟"
  }
}
```

**注**:`walkingDuration` 单位是**秒**(腾讯 API 原始),`durationText` 已换算为分钟。

---

## 五、错误码全表

### 5.1 shop 域 (`50xxx`)

| code | 含义 | 触发场景 |
|---|---|---|
| 50001 | 参数校验失败 | Request Body 字段非法 |
| 50002 | 店铺不存在 | shopId 在 shop_info 中查不到 |
| 50003 | 无权操作此店铺 | — |
| 50101 | 正在提交中,请稍候 | 入驻分布式锁(同账号 5s 内重复提交) |
| 50102 | 入驻申请不存在 | — |
| 50103 | 入驻申请状态不允许此操作 | 已通过的不能再 approve,未驳回的不能 resubmit |
| 50104 | 入驻申请已审核 | — |
| 50201 | 店铺信息更新失败 | — |
| 50202 | 店铺信息已被他人更新,请刷新后重试 | CAS 乐观锁冲突(version 不匹配) |
| 50203 | 店铺分类不存在 | — |
| 50204 | 无权操作:仅店铺 owner 可执行 | assertOwner 失败 |
| 50205 | 商品/服务不存在 | — |
| 50206 | 商品/服务状态非法 | — |
| 50207 | 部分标签模板不存在 | tagIds 含不存在的 ID |
| 50401 | 您已评价过此店铺 | uk_account_shop 兜底 |
| 50402 | 评价不存在 | — |
| 50403 | 该评价已回复 | CAS `isNull(reply_content)` 失败 |
| 50404 | 无权操作此评价 | — |
| 50405 | 仅店铺 owner 可回复评价 | — |
| 50406 | 评价已被隐藏 | P 端重复 hide / C 端撤回已删评价 |
| 50407 | 仅评价作者可撤回 | C 端 withdraw 非本人评价 |
| 50408 | 商家已回复的评价不可撤回 | C 端 withdraw 已被回复的评价 |
| 50501 | 已收藏过此店铺 | — |
| 50502 | 未收藏此店铺 | cancel 不存在的收藏 |
| 50601 | 今日已分享过此店铺,仅首次计入 | 24h 内重复(返回 false,不抛) |
| 50701 | 标签模板不存在 | — |
| 50702 | 标签绑定数据非法 | — |

### 5.2 location 域 (`51xxx`)

| code | 含义 | 触发场景 |
|---|---|---|
| 51001 | 地图参数校验失败 | 经纬度越界 / radius 超范围 |
| 51002 | 地址解析失败 | 腾讯 API 返回非零 status |
| 51003 | 地图服务调用超时 | 腾讯 API 5s 超时 |
| 51004 | 地图服务调用失败 | tencent.map.key 未配 / 网络异常 |
| 51005 | 定位权限被拒 | (前端处理为主) |

---

## 六、前端集成清单(开发顺序建议)

### 6.1 Phase A:基础设施(0.5 天)

- [ ] 封装 `request` 拦截器:自动带 `satoken` Header
- [ ] 封装 `Result<T>` / `PageResult<T>` 类型
- [ ] 封装错误码 → 用户友好提示映射表
- [ ] 封装 FileHub 上传 API(`/api/file/upload`)
- [ ] 封装定位:`wx.getLocation()` + `/api/location/reverse/geo`

### 6.2 Phase B:登录 + 入驻(1 天)

- [ ] 登录页(`wx.login` → `/api/wxauth/login`)
- [ ] 入驻申请表单(`/api/shop/settle/create`)
- [ ] 入驻状态轮询(`/api/shop/settle/status`)
- [ ] 入驻详情回填(`/api/shop/settle/detail`)

### 6.3 Phase C:地图首页(1.5 天)

- [ ] 地图组件 + markers 渲染
- [ ] 范围搜索(`/api/location/nearby/shop/page`)
- [ ] 半径控件 ±50m(debounce 300ms)
- [ ] 商家信息卡(bottom-sheet)
- [ ] 步行导航(`/api/location/walking/distance` + `wx.openLocation`)

### 6.4 Phase D:C 端业务(1 天)

- [ ] 店铺详情页(`/api/shop/detail`)
- [ ] 评价创建/列表/我的(`/api/shop/review/*`)
- [ ] 评价撤回(`/api/shop/review/withdraw`):作者本人 + 商家未回复才允许
- [ ] 收藏 add/cancel/check/my(`/api/shop/favorite/*`)
- [ ] 分享上报(`/api/shop/share/report`)

### 6.5 Phase E:B 端管理(1 天)

- [ ] 店铺信息编辑(`/api/shop/manage/update`,注意 CAS version)
- [ ] 商品 CRUD(`/api/shop/product/*`)
- [ ] 评价回复(`/api/shop/review/b/reply`)
- [ ] Dashboard(`/api/shop/b/dashboard`)
- [ ] 标签批量绑定(`/api/shop/tag/batchBind`)

### 6.6 Phase F:P 端管理(0.5 天)

- [ ] 入驻审核(`/api/shop/settle/{approve,reject}`)
- [ ] 评价管理(`/api/shop/review/p/{page,hide}`)

---

## 七、附录

### 7.1 Postman 集合

可基于本文档自动生成,关键字段:
- 全局变量:`{{baseUrl}}` = 环境域名(开发 `http://10.2.9.208:8080`;测试 `https://10.3.241.8:18093`),`{{token}}` = 登录后写入
- 测试环境按服务再派生三个变量:
  - `{{udpAdminUrl}}` = `{{baseUrl}}/udp-admin`(底座登录/文件)
  - `{{filehubUrl}}` = `{{baseUrl}}/yg-component`(FileHub 上传)
  - `{{bizUrl}}`    = `{{baseUrl}}/yg-ykzshq`(业务侧 shop/location/mall)
- 开发环境三者都等于 `{{baseUrl}}`(网关按路径路由,无需前缀)
- Header:`satoken: {{token}}`

### 7.2 联调检查清单

- [ ] 网关可达:`curl http://10.2.9.208:8080/actuator/health`
- [ ] 登录正常:`/api/wxauth/login` 返回 token
- [ ] 身份头透传:任意业务接口返回的 `data` 字段非 null(若 `HeaderContext` 抛错说明网关未配)
- [ ] FileHub 可达:`POST /yg-component/filehub/tbFileRelation/upload` 上传后返回的 `data.fileUrl` 非空(注意 annexNum 由前端生成传入)
- [ ] 腾讯地图可调:`/api/location/reverse/geo` 返回省市区(若 51004 检查 Nacos `tencent.map.key`)

### 7.3 已知限制

1. `business_shop_info` 表必须有 `idx_lng_lat(longitude, latitude)` 索引,否则 location 矩形粗筛会慢
2. 评价创建后 `shop_info.avg_score` 仅在评价数 ≥ `review_min_count_for_score`(默认 5)时计算,否则 `avg_score=0` 表示"暂无评分"
3. 分享 24h 内仅首次计 1 次,重复请求返回 `false` 不报错
4. 商品新建默认下架(`productStatus=0`),必须手动上架
5. location 接口若 `tencent.map.key` 未配置,所有调用会失败但业务不崩(返回 51004)
6. 评价图片每条最多 5 张(FileHub 侧限制)

---

## 八、mall 域接口(M2 商品/分类/地址已落地 — 2026-07-10)

> **状态总览**:
> - ✅ **Product / Category / Address** — M2 已落地,可联调
> - 🟡 **Cart / Coupon / Order / Pay / Logistics / Aftersale** — M1 骨架就位,空实现(抛 `UnsupportedOperationException("MX 实现")`)
> - 🔵 **Points 积分账户** — 占位骨架,Service 调用 try-catch 返回 balance=0

### 8.1 M2 落地范围

| 子域 | 状态 | 实现要点 | 后续 |
|---|---|---|---|
| Product 商品 | ✅ 可联调 | C 端 page/search(分类+关键词+排序)、detail(view_count++/封面+详情图分离)、recommend(view_count TOP6);P 端 create/update/status(0↔1)/delete | — |
| Category 分类 | ✅ 可联调 | C 端 listByParent(单层)/tree(内存递归);P 端 create/update(环检测)/delete(校验子分类+商品) | — |
| Address 收货地址 | ✅ 可联调 | list(默认首位)/save(上限 20,自动切换默认)/delete(删除默认自动转移)/setDefault | — |
| Cart 购物车 | ✅ 可联调 | add(同 SKU 合并 + uk 兜底)/list(实时商品信息)/update/delete/count | — |
| Coupon 优惠券模板 | ✅ 可联调 | P 端 create/update(仅 NOT_STARTED 可改)/page/offline;C 端 centerList(含已领/可领标记) | — |
| UserCoupon 用户券 | ✅ 可联调 | receive(Redis 锁 + CAS 扣减)/exchange(兑换码)/myCoupons(三 Tab)/available(可用/不可用)/calculateDiscount | — |
| Order 订单 | ✅ 可联调 | confirm(结算页聚合)/create(token+库存 CAS+券 CAS+积分冻结)/page/detail/cancel/confirmReceive;P 端 page/ship | M5 联支付 |
| Pay 支付 | 🟡 Mock 可联调 | dev profile 返回 MOCK_PREPAY_ID,prod profile 抛 UnsupportedOperationException | M5 |
| Logistics 物流 | 🟡 骨架 | — | M6 |
| Aftersale 售后 | 🟡 骨架 | — | M7 |
| Points 积分账户 | 🔴 占位 | balance=0,freeze/release/earn 静默 no-op | points 域落地 |

### 8.2 路由清单(全量)

**C 端(`/api/mall/*`)**:
- `POST /api/mall/product/{page,search,detail,recommend}` ✅
- `GET  /api/mall/category/{list,tree}` ✅
- `POST /api/mall/cart/{add,list,update,delete,count}` ✅
- `POST /api/mall/address/{list,save,delete,default}` ✅
- `POST /api/mall/coupon/{center,receive,exchange,my,available}` ✅
- `POST /api/mall/order/{confirm,create,page,detail,cancel,confirmReceive}` ✅
- `POST /api/mall/pay/create` ✅(M5 已落地;prod 走 wxpay,dev 走 mockpay)
- `POST /api/mall/pay/callback/{channel}` ✅(M5 已落地;**网关白名单,无需 satoken**)
- `POST /api/mall/logistics/query` ✅(M6 已落地;dev 走 Mock,customer/key 配置后真实调快递100)
- `POST /api/mall/aftersale/{apply,page,detail,cancel,shipBack}` 🟡

**P 端(`/api/admin/mall/*`)**:
- `POST /api/admin/mall/product/{create,update,status,delete}` ✅
- `POST /api/admin/mall/category/{create,update,delete}` ✅
- `POST /api/admin/mall/coupon/{create,update,page,offline}` ✅
- `POST /api/admin/mall/order/{page,ship}` ✅
- `POST /api/admin/mall/aftersale/{page,audit}` 🟡

### 8.2 路由清单(M1 骨架)

**C 端(`/api/mall/*`)**:
- `POST /api/mall/product/{page,search,detail,recommend}`
- `GET  /api/mall/category/{list,tree}`
- `POST /api/mall/cart/{add,list,update,delete,count}`
- `POST /api/mall/address/{list,save,delete,default}`
- `POST /api/mall/coupon/{center,receive,exchange,my,available}`
- `POST /api/mall/order/{confirm,create,page,detail,cancel,confirmReceive}`
- `POST /api/mall/pay/create` — M1 返回 Mock 唤起参数(dev 环境)
- `POST /api/mall/pay/callback/{channel}` — **网关白名单,无需 satoken**
- `POST /api/mall/logistics/query`
- `POST /api/mall/aftersale/{apply,page,detail,cancel,shipBack}`

**P 端(`/api/admin/mall/*`)**:
- `POST /api/admin/mall/product/{create,update,status,delete}`
- `POST /api/admin/mall/category/{create,update,delete}`
- `POST /api/admin/mall/coupon/{create,update,page,offline}`
- `POST /api/admin/mall/order/{page,ship}`
- `POST /api/admin/mall/aftersale/{page,audit}`

### 8.3 mall 域错误码段位(`52xxx`)

| 段位 | 子域 | 示例 |
|---|---|---|
| 52001-52099 | 通用 | `MALL_PARAM_INVALID`(52001) / `MALL_PERMISSION_DENIED`(52002) |
| 52100-52199 | 商品/分类 | `MALL_PRODUCT_NOT_FOUND`(52101) / `MALL_PRODUCT_STOCK_INSUFFICIENT`(52103) / `MALL_CATEGORY_NOT_FOUND`(52151) |
| 52200-52299 | 购物车 | `MALL_CART_QUANTITY_EXCEED`(52201) / `MALL_CART_ITEM_NOT_FOUND`(52202) |
| 52300-52399 | 订单 | `MALL_ORDER_NOT_FOUND`(52301) / `MALL_ORDER_TOKEN_EXPIRED`(52302) / `MALL_ORDER_STATUS_MISMATCH`(52303) |
| 52400-52499 | 优惠券 | `MALL_COUPON_NOT_AVAILABLE`(52401) / `MALL_COUPON_PER_LIMIT_EXCEEDED`(52405) / `MALL_COUPON_ALREADY_USED`(52409) |
| 52500-52599 | 支付 | `MALL_PAY_AMOUNT_TOO_SMALL`(52501) / `MALL_PAY_CHANNEL_NOT_SUPPORTED`(52502) / `MALL_PAY_CALLBACK_VERIFY_FAIL`(52503) / `MALL_REFUND_FAILED`(52504) / `MALL_PAY_ORDER_STATUS_INVALID`(52506) / `MALL_PAY_OPENID_MISSING`(52507) / `MALL_PAY_AMOUNT_MISMATCH`(52508) / `MALL_PAY_CALLBACK_DUPLICATE`(52509) / `MALL_PAY_WX_API_FAIL`(52510) / `MALL_PAY_CONFIG_MISSING`(52511) |
| 52600-52699 | 物流 | `MALL_LOGISTICS_QUERY_FAILED`(52601) / `MALL_LOGISTICS_COMPANY_NOT_FOUND`(52602) / `MALL_LOGISTICS_ORDER_NOT_SHIPPED`(52603) / `MALL_LOGISTICS_PERMISSION_DENIED`(52604) / `MALL_LOGISTICS_AUTO_DETECT_FAIL`(52605) |
| 52700-52799 | 售后 | `MALL_AFTERSALE_NOT_FOUND`(52701) / `MALL_AFTERSALE_STATUS_INVALID`(52702) |
| 52800-52899 | 积分 | `MALL_POINTS_INSUFFICIENT`(52801) / `MALL_POINTS_DEDUCT_EXCEED_LIMIT`(52802) |
| 52900-52999 | 地址 | `MALL_ADDRESS_NOT_FOUND`(52901) / `MALL_ADDRESS_LIMIT_EXCEEDED`(52902) |

### 8.4 支付策略配置

| profile | `mall.pay.mock.enabled` | 启用策略 |
|---|---|---|
| dev / 本地 | `true`(或缺失) | `MockPayStrategy`(返回 `MOCK_PREPAY_ID_xxx`) |
| prod | `false` | `WxPayStrategy`(✅ M5 已落地,真实 JSAPI 下单 / 回调验签 / 查单 / 退款) |

**网关白名单**:`/api/mall/pay/callback/**` 必须在 gateway 不走 Sa-Token 鉴权,否则微信回调会被 401。

**prod profile Nacos 必填配置**(yg-ykzshq.yaml):
```yaml
mall:
  pay:
    mock:
      enabled: false
    wx:
      app-id: wxXXXXXXXXXX           # 小程序 AppID
      mch-id: "16XXXXXXX"             # 商户号
      mch-serial-no: "XXXXX"          # 商户证书序列号
      api-v3-key: "XXXXX"             # APIv3 密钥(32 位)
      private-key: |                  # 商户 API 私钥(PEM 完整含 BEGIN/END)
        -----BEGIN PRIVATE KEY-----
        MIIEvQIBADANBgkqhkiG...
        -----END PRIVATE KEY-----
      notify-url: https://your-domain/api/mall/pay/callback/wxpay
    query:
      interval-ms: 120000             # 查单兜底扫描间隔(默认 2 分钟)
      initial-delay-ms: 60000         # 启动后首次扫描延迟(默认 60s)
```

**openid 写入 Sa-Token session**:C 端 wxauth 登录时需 `StpUtil.getSession().set("wxOpenid", openid)`,否则发起支付会抛 `52507 未获取到微信 openid`。

### 8.4.1 `POST /api/mall/pay/create` — 发起支付(✅ M5 已落地)

请求(`application/x-www-form-urlencoded` 或 query):
```
POST /api/mall/pay/create?orderId=12345&channelCode=wxpay
Header: satoken: <token>
```

| 参数 | 必填 | 说明 |
|---|---|---|
| `orderId` | 是 | 订单 id(必须为 PENDING_PAY 状态) |
| `channelCode` | 否 | 渠道编码,默认 `wxpay`;可选 `mockpay`(dev) |

成功响应:
```json
{
  "code": 0,
  "data": {
    "appId": "wxXXXXXXXXXX",
    "timeStamp": "1719900000",
    "nonceStr": "abc123def456",
    "packageStr": "prepay_id=wx20240701123456abc",
    "signType": "RSA",
    "paySign": "base64...",
    "prepayId": null,
    "channel": "wxpay"
  },
  "msg": "success"
}
```

字段说明:前端小程序调用 `wx.requestPayment({...data})` 唤起支付,字段一一映射(`packageStr` → `package`)。

错误码:
| code | 含义 | 触发场景 |
|---|---|---|
| 52100 | 商品不存在/下架 | — |
| 52301 | 订单不存在 | orderId 错误 |
| 52302 | token 过期 | — |
| 52506 | 订单状态非待付款,不可发起支付 | 订单已支付/取消 |
| 52507 | 未获取到微信 openid,请重新登录 | session 缺 openid,需重新登录 |
| 52501 | 实付金额低于 0.01 元 | — |
| 52510 | 调用微信支付接口失败 | 微信侧返回错误,见 msg |

### 8.4.2 `POST /api/mall/pay/callback/wxpay` — 微信支付回调(无 Sa-Token)

**无需 `satoken` 头**,gateway 白名单放行。微信支付平台调用此接口通知支付结果。

请求:
```
POST /api/mall/pay/callback/wxpay
Content-Type: application/json
Wechatpay-Serial: <平台证书序列号>
Wechatpay-Timestamp: <时间戳>
Wechatpay-Nonce: <随机串>
Wechatpay-Signature: <平台签名>

<resource.ciphertext JSON body>
```

响应(微信 V3 ACK):
```json
{"code":"SUCCESS","message":"成功"}
```

**幂等保证**:同 transactionId 7 天内只处理一次(Redis SET NX 兜底 + 订单状态机 CAS 双保险)。

**金额校验**:回调 amount 与订单 payAmount 差值 > 0.01 元抛 `52508`,保证资金安全。

**查单兜底**:每 2 分钟扫描创建超 5 分钟仍 PENDING_PAY 的订单,主动调 wxpay 查单接口;若已支付则触发 `confirmPayment`(状态机 + 券确认 + 积分确认)。

### 8.5 商品 Product 接口契约(✅ 已落地)

#### 8.5.1 `POST /api/mall/product/page` — C 端商品分页

请求体:
```json
{
  "categoryId": 100,
  "keyword": "可乐",
  "sortBy": "sales",
  "current": 1,
  "size": 20
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `categoryId` | 否 | 商城分类 ID,空=不限分类 |
| `keyword` | 否 | 关键词,模糊匹配 productName/productNo/brandName |
| `sortBy` | 否 | `sales`(默认,销量↓) / `price_asc` / `price_desc` / `newest`(上架时间↓) |
| `current` | 是 | 页码,1-based,默认 1 |
| `size` | 是 | 每页条数,默认 20,上限 100 |

响应:`PageResult<MallProductResponse>`
```json
{
  "code": 0,
  "data": {
    "records": [
      {
        "id": 1,
        "productName": "可口可乐 330ml",
        "coverImageUrl": "https://...",
        "sellPrice": 2.50,
        "originalPrice": 3.00,
        "soldCount": 1200,
        "categoryId": 100,
        "categoryName": "饮料",
        "detailImageUrls": ["https://...", "https://..."]
      }
    ],
    "total": 87, "current": 1, "size": 20, "pages": 5
  }
}
```

> **图片说明**:FileHub 同一 annexNum 下的图片,第 1 张为 `coverImageUrl`,其余为 `detailImageUrls`(V1.13 改名,原 `coverImage` / `detailImages`)。
> 商品无图片时 `coverImageUrl=null`,`detailImageUrls=[]`。

#### 8.5.2 `POST /api/mall/product/search` — C 端搜索

请求/响应同 §8.5.1。差异:`keyword` 为空时直接返回空结果(不查询)。

#### 8.5.3 `POST /api/mall/product/detail` — C 端商品详情

请求参数(Query):`id=<productId>`

响应:`MallProductDetailResponse`
```json
{
  "code": 0,
  "data": {
    "id": 1,
    "productName": "可口可乐 330ml",
    "coverImageUrl": "https://...",
    "detailImageUrls": ["https://..."],
    "sellPrice": 2.50,
    "originalPrice": 3.00,
    "description": "<富文本>",
    "soldCount": 1200,
    "stockCount": 80,
    "categoryId": 100,
    "categoryName": "饮料",
    "servicePhone": "400-xxx-xxxx"
  }
}
```

> - `stockCount` = `stock - stock_locked`(可售库存)
> - `servicePhone` 来自 `system_config.mall_service_phone`
> - 每次调用 view_count 自增(best-effort,失败不阻塞)

#### 8.5.4 `POST /api/mall/product/recommend` — C 端推荐

请求参数(Query):`excludeProductIds=<id1>&excludeProductIds=<id2>`(可空)

响应:`Result<List<MallProductResponse>>`,固定返回 6 条(view_count TOP6,销量兜底)。

#### 8.5.5 P 端 `POST /api/admin/mall/product/create`

请求体:`MallProductCreateRequest`(productName/categoryId/annexNum/sellPrice/stock 必填)

```json
{
  "productName": "可口可乐 330ml",
  "categoryId": 100,
  "annexNum": "annex_20260710_001",
  "sellPrice": 2.50,
  "originalPrice": 3.00,
  "stock": 100,
  "productDetail": "<p>详情</p>",
  "productNo": "COCA-330",
  "brandName": "可口可乐"
}
```

响应:`Result<Long>`(新商品 ID)。**新建默认下架**(productStatus=0),需手动调 `/status` 上架。

#### 8.5.6 P 端 `POST /api/admin/mall/product/update`

请求体:`MallProductUpdateRequest`(`productId` 必填,其余字段可空=不更新)

#### 8.5.7 P 端 `POST /api/admin/mall/product/status` — 上下架

请求参数(Query):`productId=<id>&status=<0|1>`

| status | 含义 |
|---|---|
| 0 | 下架(C 端不可见) |
| 1 | 上线(C 端可见可下单) |

幂等:当前状态与目标一致时返回 success 不报错。

#### 8.5.8 P 端 `POST /api/admin/mall/product/delete`

请求参数(Query):`productId=<id>`

逻辑删除(del_flag=1) + best-effort 清理 FileHub 图片(失败不影响主流程)。

### 8.6 分类 Category 接口契约(✅ 已落地)

#### 8.6.1 `GET /api/mall/category/list` — 按父 ID 查下一级

请求参数(Query):`parentId=<id>`(空或 0 = 一级分类)

响应:`Result<List<MallCategoryNode>>`(不含 children 字段)
```json
{"code":0,"data":[
  {"id":100,"categoryName":"饮料","categoryIconUrl":"https://filehub.../drink.png","parentId":0,"categoryLevel":1,"categorySort":1}
]}
```

#### 8.6.2 `GET /api/mall/category/tree` — 完整分类树

响应:`Result<List<MallCategoryNode>>`(递归 children,叶子节点 children=null)
```json
{"code":0,"data":[
  {"id":100,"categoryName":"饮料","categoryLevel":1,"children":[
    {"id":101,"categoryName":"碳酸饮料","categoryLevel":2,"children":null}
  ]}
]}
```

#### 8.6.3 P 端 `POST /api/admin/mall/category/create`

请求体:`MallCategoryCreateRequest`
```json
{
  "categoryName": "碳酸饮料",
  "categoryIconAnnexNum": "ANN_mall_drink_1689300000001",
  "parentId": 100,
  "categorySort": 1
}
```
- `parentId=0`(默认) → 一级分类,自动推断 level=1
- `parentId` 非零时,自动算 level=parent.level+1,父不存在抛 52151
- `categoryIconAnnexNum`:FileHub 上传后返回的 annex_num(≤64 字符);为空时图标为 null

#### 8.6.4 P 端 `POST /api/admin/mall/category/update`

请求体:同 create,但 `categoryId` 必填。`parentId` 可空=不移动。

环检测:不允许把自己设为父分类,或挂到自己的子孙下(抛 52001)。

#### 8.6.5 P 端 `POST /api/admin/mall/category/delete`

请求参数(Query):`categoryId=<id>`

校验:有子分类抛 52152;有商品抛 52153。

### 8.7 收货地址 Address 接口契约(✅ 已落地)

> 所有接口需 `satoken` 头,后端按 HeaderContext.getAccountId() 校验归属。

#### 8.7.1 `POST /api/mall/address/list`

响应:`Result<List<MallAddressResponse>>`(默认地址排首位,其余按 update_time↓)

```json
{"code":0,"data":[
  {"id":1,"receiverName":"张三","receiverPhone":"13800138000",
   "province":"北京市","city":"北京市","district":"海淀区",
   "detailAddress":"中关村大街 1 号","isDefault":1},
  {"id":2,"receiverName":"李四",...,"isDefault":0}
]}
```

#### 8.7.2 `POST /api/mall/address/save` — 新增/更新

请求体:`MallAddressSaveRequest`
```json
{
  "addressId": null,
  "receiverName": "张三",
  "receiverPhone": "13800138000",
  "province": "北京市",
  "city": "北京市",
  "district": "海淀区",
  "detailAddress": "中关村大街 1 号",
  "isDefault": 1
}
```

- `addressId=null` → 新增;非空 → 更新
- 新增时若同账户地址数 ≥ 20,抛 52902
- `isDefault=1` 时,自动把同账户其他地址设为非默认(事务保证)

响应:`Result<Long>`(地址 ID)

#### 8.7.3 `POST /api/mall/address/delete`

请求参数(Query):`addressId=<id>`

若删除的是默认地址,自动选最近修改的一条作为新默认(避免 C 端默认地址为空)。

#### 8.7.4 `POST /api/mall/address/default`

请求参数(Query):`addressId=<id>`

把指定地址设为默认,同账户其他地址自动改为非默认。

### 8.8 待落地接口契约(M5-M7)

> Pay ✅ 已落地(§8.4.1/8.4.2);Logistics ✅ 已落地(§8.8.1);Aftersale 接口契约将在 M7 落地时补充。
> 设计文档参考 [详细设计/mall/](../../../详细设计/mall/)。

### 8.8.1 物流查询 Logistics 接口契约(✅ M6 已落地)

#### 快递100 配置(prod Nacos 必填)

```yaml
mall:
  logistics:
    kuaidi100:
      customer: "xxxxxx"            # 快递100 customer(注册后获得)
      key: "xxxxxx"                 # 快递100 授权 key
      query-url: https://poll.kuaidi100.com/poll/query.do
      auto-detect-url: https://www.kuaidi100.com/autonumber/autoComNum
    cache-ttl-minutes: 30           # Redis 缓存 TTL
```

**Mock 模式**:`customer` / `key` 缺失时自动降级,查询返回 `[Mock 模式] 已发货` 单条轨迹;dev 环境无需配置即可联调。

#### `POST /api/mall/logistics/query` — C 端查询订单物流

请求(`application/x-www-form-urlencoded` 或 query):
```
POST /api/mall/logistics/query?orderId=12345
Header: satoken: <token>
```

| 参数 | 必填 | 说明 |
|---|---|---|
| `orderId` | 是 | 订单 id,必须属于当前登录用户 |

成功响应(轨迹倒序,最新在前):
```json
{
  "code": 0,
  "data": {
    "shippingCompany": "yunda",
    "shippingNo": "YT1234567890",
    "shippingTime": "2026-07-13 10:00:00",
    "isSigned": false,
    "isAbnormal": false,
    "traces": [
      { "time": "2026-07-13 14:30:00", "context": "【南京市】已到达 南京转运中心" },
      { "time": "2026-07-13 09:00:00", "context": "【苏州市】韵达快递 已揽件" }
    ]
  }
}
```

错误码:
| code | 含义 | 触发场景 |
|---|---|---|
| 52301 | 订单不存在 | orderId 错误 |
| 52601 | 物流查询失败 | 快递100 接口异常 |
| 52602 | 快递公司编码未映射 | shippingCompany 在快递100 中找不到对应 code |
| 52603 | 订单未发货,无物流信息 | 订单状态 PENDING_PAY/PENDING_SHIP |
| 52604 | 无权查询该订单物流 | orderId 非当前用户订单 |
| 52605 | 快递公司自动识别失败 | shippingNo 无法识别(自动识别 API 返回空) |

**P 端发货提示**:`POST /api/admin/mall/order/ship` 接口的 `shippingCompany` 字段可填快递100 标准编码(如 `yunda/zhongtong/shunfeng/jd/youzhengguonei`),后端透明透传。若不填,M6 调用 `autoDetectCompany` 自动识别。

### 8.9 购物车 Cart 接口契约(✅ 已落地)

#### 8.9.1 `POST /api/mall/cart/add` — 加购

请求体:
```json
{ "productId": 1, "quantity": 2 }
```
- 同 SKU 重复加购自动合并数量(数量 + N)
- 并发场景由 `uk_account_product_tenant` 兜底,自动重试合并
- 合并后数量 > 99 抛 52201

响应:`Result<Void>`(success)

#### 8.9.2 `POST /api/mall/cart/list` — 列表

响应:`Result<List<MallCartResponse>>`
```json
{"code":0,"data":[
  {"cartId":10,"productId":1,"productName":"可口可乐 330ml",
   "coverImageUrl":"https://...","sellPrice":2.50,
   "quantity":2,"stockCount":80,"outOfStock":false,
   "productImageUrls":["https://..."]}
]}
```
- `stockCount` = `stock - stock_locked`(可售库存)
- `outOfStock=true` 表示库存不足或商品已下架
- 商品已被 P 端删除的购物车项仍返回(minimal 字段),前端可提示"商品不存在"

#### 8.9.3 `POST /api/mall/cart/update` — 修改数量

请求体:
```json
{ "cartId": 10, "quantity": 3 }
```
- quantity 范围 1~99
- 带账户 ID 校验防越权,不存在抛 52202

#### 8.9.4 `POST /api/mall/cart/delete` — 批量删除

请求体:`[10, 11, 12]`(cartId 数组)
逻辑删除,带账户 ID 校验防越权。

#### 8.9.5 `POST /api/mall/cart/count` — 角标总数

响应:`Result<Integer>`,用于小程序 tab 红点。

### 8.10 优惠券模板 Coupon 接口契约(✅ 已落地)

#### 8.10.1 P 端 `POST /api/admin/mall/coupon/create`

请求体:`MallCouponCreateRequest`
```json
{
  "couponName": "新人满 50 减 10",
  "couponType": 0,
  "thresholdAmount": 50.00,
  "discountAmount": 10.00,
  "totalCount": 1000,
  "perLimit": 1,
  "validFrom": "2026-07-15 00:00:00",
  "validUntil": "2026-08-15 23:59:59",
  "useScope": 0,
  "exchangeCode": "NEWBIE10"
}
```

| 字段 | 说明 |
|---|---|
| `couponType` | 0-满减 / 1-折扣(0.8=8 折) / 2-固定无门槛 |
| `thresholdAmount` | 满减券必填,满 N 元 |
| `discountAmount` | 满减/固定=优惠金额;折扣=折扣率(0.8=8 折) |
| `discountCap` | 折扣券上限(最多抵扣多少元),仅折扣券有效 |
| `perLimit` | 每人限领,默认 1 |
| `useScope` | 0-全场通用 / 1-指定分类(scopeCategoryIds 必填 JSON 数组字符串) |
| `exchangeCode` | 兑换码,可空 |

新建后 `couponStatus` 自动按时间窗口算:0 未开始 / 1 进行中 / 2 已结束。
`remainingCount = totalCount`。

#### 8.10.2 P 端 `POST /api/admin/mall/coupon/update`

仅 **NOT_STARTED(0)** 状态的券可改。改时间窗口后自动重算 status。改 totalCount 时按已领数保留:
新 remaining = 新 total - 已领数。

#### 8.10.3 P 端 `POST /api/admin/mall/coupon/page`

请求参数(Query):`current=1&size=20`

响应:`PageResult<MallCouponResponse>`

#### 8.10.4 P 端 `POST /api/admin/mall/coupon/offline`

请求参数(Query):`couponId=<id>`

下架后 couponStatus=3,C 端领券中心不可见,**已领取的券不影响使用**。幂等。

#### 8.10.5 C 端 `POST /api/mall/coupon/center` — 领券中心

请求参数(Query):`current=1&size=20`

响应:`PageResult<MallCouponResponse>`,仅展示 NOT_STARTED + ACTIVE 的券,每条含:
```json
{
  "couponId": 1,
  "couponName": "新人满 50 减 10",
  "couponType": 0,
  "thresholdAmount": 50.00,
  "discountAmount": 10.00,
  "validFrom": "...", "validUntil": "...",
  "remainingCount": 998,
  "perLimit": 1,
  "alreadyReceived": false,
  "canReceive": true
}
```

### 8.11 用户券 UserCoupon 接口契约(✅ 已落地)

#### 8.11.1 `POST /api/mall/coupon/receive` — 领取

请求体:
```json
{ "couponId": 1 }
```
- Redis 锁(accountId+couponId,5s TTL)防同用户并发领
- CAS 扣减 `remaining_count`(条件 > 0),失败抛 52404 库存不足
- per_limit 校验:已领取数 < perLimit 才能领,否则抛 52405

#### 8.11.2 `POST /api/mall/coupon/exchange` — 兑换码

请求体:
```json
{ "exchangeCode": "NEWBIE10" }
```
- 按 exchangeCode 反查券模板,流程同 receive

#### 8.11.3 `POST /api/mall/coupon/my` — 我的券三 Tab

请求参数(Query):`useStatus=<0|1|2>&current=1&size=20`

| useStatus | Tab |
|---|---|
| 0 | 未使用 |
| 1 | 已使用 |
| 2 | 已失效 |

响应:`PageResult<MallCouponResponse>`,每条含 `userCouponId`(下单时回传)+ 完整券模板字段。

#### 8.11.4 `POST /api/mall/coupon/available` — 结算页可用券

请求体:
```json
{ "productAmount": 80.00 }
```

响应:`Result<List<List<MallCouponResponse>>>`,固定返回 2 个列表:
```json
{"code":0,"data":[
  [ /* 可用券 */ { "userCouponId": 1, "couponName": "...", "canUse": true } ],
  [ /* 不可用券 */ { "userCouponId": 2, "couponName": "...", "canUse": false, "unavailableReason": "未满 100 元" } ]
]}
```

判定规则:
- 券过期/未开始 → 不可用,原因"券已过期" / "券未开始"
- 满减券门槛未达 → 不可用,原因"未满 N 元"
- 折扣券 / 固定券 → 总可用(无门槛)

> **注**:`useScope=1`(指定分类)的可用性判断留给 M4 下单时按订单商品分类精确计算(本接口仅按订单总额判定)。

### 8.12 订单 Order 接口契约(✅ 已落地)

#### 8.12.1 `POST /api/mall/order/confirm` — 结算页数据组装

请求体:
```json
{
  "source": "cart",
  "cartItemIds": [10, 11],
  "productId": null,
  "quantity": null
}
```

| source | 必填字段 | 说明 |
|---|---|---|
| `cart` | `cartItemIds` | 购物车结算,校验所有 cartId 归属当前用户 |
| `direct` | `productId` + `quantity` | 立即购买 |

响应:`MallOrderConfirmResponse`
```json
{
  "code": 0,
  "data": {
    "addressList": [...],
    "defaultAddressId": 1,
    "productItems": [
      {"productId":1,"productName":"可口可乐","coverImageUrl":"...",
       "price":2.50,"quantity":2,"amount":5.00}
    ],
    "productAmount": 5.00,
    "freightAmount": 0.00,
    "availableCoupons": [...],
    "unavailableCoupons": [...],
    "pointsBalance": 1000,
    "pointsExchangeRate": 100,
    "maxPointsAmount": 1.50
  }
}
```

> - `pointsExchangeRate` 默认 100(100 积分=1 元),来自 system_config
> - `maxPointsAmount` = `productAmount × points_deduct_max_ratio`(默认 0.30)
> - 本接口不扣库存,只读快照(防止 confirm 后商品下架,create 会再校验)

#### 8.12.2 `POST /api/mall/order/create` — 下单

请求体:`MallOrderCreateRequest`
```json
{
  "source": "cart",
  "cartItemIds": [10, 11],
  "addressId": 1,
  "couponId": 5,            // user_coupon.id,null=不用券
  "pointsDeductAmount": 1.50,
  "orderRemark": "少放冰",
  "tokenId": "tok_abc123"   // 防重 token,必须先调 confirm 拿到
}
```

> **当前实现**:`tokenId` 由前端生成(uuid 即可),后端 Redis SET NX EX 30min 校验。后续可改为 confirm 接口下发。
>
> **下单流程**:
> 1. token 防重(同 tokenId 二次提交抛 52302)
> 2. dedup_key 兜底(同 cartItemIds 二次提交抛 52309)
> 3. 重新查商品价格(防止 confirm 后变价)+ 校验上架
> 4. 库存 CAS 预扣(`stock_locked += qty,WHERE stock - stock_locked >= qty`)
> 5. 券 CAS 锁定(`user_coupon.use_status: UNUSED → IN_USE`)
> 6. 积分冻结(`balance -= points, frozen_balance += points`)
> 7. 写订单 + 订单明细
> 8. source=cart 时清理购物车

响应:`Result<Long>`(订单 ID)

**金额计算**:`payAmount = productAmount - couponAmount - pointsAmount + freightAmount`
- `payAmount ≤ 0` 时直接进入待发货状态(免支付,M5 联调时调整)
- 默认 `freightAmount=0`(MVP 阶段无运费)

#### 8.12.3 `POST /api/mall/order/page` — 我的订单

请求体:`MallOrderPageRequest`
```json
{ "orderStatus": 0, "keyword": "MO2607", "current": 1, "size": 10 }
```

`orderStatus` 空=全部,0-4 对应待付款/待发货/待收货/已完成/已取消。

响应:`PageResult<MallOrderResponse>`,每条含商品快照 + 当前状态可执行 `actions`(如 `["CANCEL","PAY"]`)。

#### 8.12.4 `POST /api/mall/order/detail`

请求参数(Query):`orderId=<id>`

响应:`MallOrderResponse`,带完整 `productItems` 快照。

#### 8.12.5 `POST /api/mall/order/cancel` — 取消

请求参数(Query):`orderId=<id>&reason=不想要了`

仅 `PENDING_PAY(0)` 可取消。同事务释放:
- 库存(stock_locked -= qty)
- 券(use_status: IN_USE → UNUSED)
- 积分(frozen_balance -= points, balance += points)

#### 8.12.6 `POST /api/mall/order/confirmReceive` — 确认收货

请求参数(Query):`orderId=<id>`

仅 `PENDING_RECEIVE(2)` 可确认,状态机 → `COMPLETED(3)`。

#### 8.12.7 P 端 `POST /api/admin/mall/order/page`

请求/响应同 §8.12.3,差异:
- 不按 `buyerAccountId` 过滤
- 响应额外含 `buyerAccountId` / `receiverName` / `receiverPhone` / `fullAddress`(收货信息)

#### 8.12.8 P 端 `POST /api/admin/mall/order/ship` — 发货

请求体:`MallOrderShipRequest`
```json
{ "orderId": 1, "shippingCompany": "shunfeng", "shippingNo": "SF1234567890" }
```

仅 `PENDING_SHIP(1)` 可发货,状态机 → `PENDING_RECEIVE(2)`。

#### 8.12.9 `POST /api/mall/order/queryPayStatus` — 前端支付后轮询查单(✅ 已落地)

请求参数(Query):`orderId=<id>`

**用途**:用户完成 `wx.requestPayment()` 后,前端不能信任小程序回调,需主动轮询确认支付状态。
**轮询策略**:每 3 秒一次,最多 10 次(30 秒),超时提示"支付结果确认中,请稍后在我的订单里查看"。

响应:`MallOrderPayStatusResponse`
```json
{
  "orderId": 100001,
  "orderNo": "MO26071314001234",
  "orderStatus": 1,
  "paySuccess": true,
  "payTime": "2026-07-13 14:01:23",
  "transactionId": "wx_tx_xxxxxx"
}
```

- `paySuccess=true` 当且仅当 `orderStatus ≥ PENDING_SHIP(1)` 且非 CANCELLED(4)
- 该接口**不调 wxpay**(避免轮询打爆第三方配额);远端补单由后端定时任务(每 2min 扫 [5min,28min] 窗口的 PENDING_PAY 订单)兜底

#### 8.12.10 取消订单的查单双保险(✅ 已落地)

设计文档 §6.4 要求:用户临近超时付款但微信回调延迟/丢失,本地 status 仍为 PENDING_PAY 时,直接走取消流程会"用户已扣款但订单被取消"。

- `POST /api/mall/order/cancel` 在 prod 环境(`mall.pay.mock.enabled=false`)会先调 wxpay 查单:
  - 已付 → 自动触发 `confirmPayment`,返回错误码 `52303 MALL_ORDER_STATUS_MISMATCH:订单已支付,不能取消`
  - 未付 → 正常取消
  - 查单异常 → 不阻断取消(confirmPayment 幂等可补)
- dev/mock 环境:跳过查单,直接放行

### 8.13 售后 Aftersale 接口契约(✅ M7 已落地)

#### 8.13.1 状态机

```
仅退款路径(REFUND_ONLY, type=1):
  PENDING_AUDIT(0) ──P 端 approve──→ REFUNDING(2) ──退款成功──→ COMPLETED(4)
        │
        └──P 端 reject──→ REJECTED(5)
        └──C 端 cancel──→ CANCELLED(6)

退货退款路径(RETURN_REFUND, type=2):
  PENDING_AUDIT(0) ──P 端 approve──→ APPROVED(1) ──C 端 shipBack──→ RETURNING(3)
                                                                  └──P 端 approve──→ REFUNDING(2) ──→ COMPLETED(4)
```

#### 8.13.2 申请售后前置条件

| 订单状态 | 允许售后类型 | 时效要求 |
|---|---|---|
| PENDING_SHIP(1) | 仅退款(type=1) | 无 |
| PENDING_RECEIVE(2) | 仅退款(type=1) | 无 |
| COMPLETED(3) | 退货退款(type=2) | 签收后 7 天内(`mall_aftersale_window_days` 可配) |

#### 8.13.3 `POST /api/mall/aftersale/apply` — C 端申请售后

请求体:`MallAftersaleApplyRequest`
```json
{
  "orderId": 1001,
  "aftersaleType": 2,
  "refundReason": "商品与描述不符",
  "refundImageAnnexNums": ["refund_1001_1689300000001"]
}
```
- `aftersaleType`: 1=仅退款 2=退货退款
- `refundReason`: ≤200 字
- `refundImageAnnexNums`: ≤6 个 annex_num(FileHub 上传后返回)

响应:`Result<Long>` — 新建的 aftersaleId

**关键约束**:
- 同账号同订单已有进行中(0/1/2/3)售后 → 报 `52704 MALL_AFTERSALE_ALREADY_EXISTS`
- 已收货选仅退款,或未收货选退货退款 → 报 `52702 MALL_AFTERSALE_STATUS_INVALID`
- 签收超 7 天 → 报 `52703 MALL_AFTERSALE_TIME_EXPIRED`
- 退款金额 = 订单实付金额(payAmount),不支持部分退款(MVP)

#### 8.13.4 `POST /api/mall/aftersale/page` — C 端我的售后列表

请求体:`MallAftersalePageRequest`
```json
{ "aftersaleStatus": null, "current": 1, "size": 10 }
```
- `aftersaleStatus`: 0-6,null=全部

响应:`PageResult<MallAftersaleResponse>`

```json
{
  "records": [{
    "id": 2001, "aftersaleNo": "SH26071314001234",
    "orderId": 1001, "orderNo": "MO26071314001234",
    "aftersaleType": 2, "aftersaleStatus": 4, "statusDesc": "已完成",
    "refundAmount": 99.00, "refundReason": "商品与描述不符",
    "refundImageUrls": ["https://filehub.../refund_1001.jpg"],
    "couponReturnId": 555, "pointsReturn": 100,
    "auditTime": "2026-07-13 14:05:00",
    "refundTime": "2026-07-13 14:05:30",
    "returnShippingCompany": "shunfeng", "returnShippingNo": "SF123",
    "createTime": "2026-07-13 14:00:00",
    "actions": ["VIEW"]
  }],
  "total": 1, "current": 1, "size": 10, "pages": 1
}
```

**actions 字段(C 端按钮)**:
- PENDING_AUDIT(0) / APPROVED(1): `["CANCEL"]`
- APPROVED(1): 额外含 `"SHIP_BACK"`
- COMPLETED(4): `["VIEW"]`
- 其他: `[]`

#### 8.13.5 `POST /api/mall/aftersale/detail?aftersaleId=xxx` — C 端售后详情

响应:`MallAftersaleResponse`(同 §8.13.4 单条结构)

#### 8.13.6 `POST /api/mall/aftersale/cancel?aftersaleId=xxx` — C 端取消售后

- 仅 `PENDING_AUDIT(0)` 或 `APPROVED(1)` 可取消 → `CANCELLED(6)`
- 其他状态报 `52702 MALL_AFTERSALE_STATUS_INVALID`

#### 8.13.7 `POST /api/mall/aftersale/shipBack` — C 端填退回快递(退货退款专用)

请求体:`MallAftersaleShipBackRequest`
```json
{ "aftersaleId": 2001, "shippingCompany": "shunfeng", "shippingNo": "SF1234567890" }
```
- 仅 `APPROVED(1)` 可填 → `RETURNING(3)`

#### 8.13.8 P 端 `POST /api/admin/mall/aftersale/page` — 售后管理列表

请求/响应同 §8.13.4,差异:不按 `buyerAccountId` 过滤,响应额外含 `buyerAccountId`。

#### 8.13.9 P 端 `POST /api/admin/mall/aftersale/audit` — 审核售后

请求体:`MallAftersaleAuditRequest`
```json
{ "aftersaleId": 2001, "approved": true, "rejectReason": null }
```

**审核逻辑(根据当前状态分支)**:

| 当前状态 | approved=true | approved=false |
|---|---|---|
| PENDING_AUDIT(0) + type=1(仅退款) | 0→2,发起退款,2→4 | 0→5(填 rejectReason) |
| PENDING_AUDIT(0) + type=2(退货退款) | 0→1(等待用户回寄) | 0→5 |
| RETURNING(3)(P 端确认收货) | 3→2,发起退款,2→4 | 不支持(只能继续等待或由用户取消) |

**退款成功后的副作用**(MVP 同步执行):
1. 调用 `PayStrategy.refund`(prod=微信支付 V3 退款,dev=Mock 直接成功)
2. 券回退:关联该订单的 `user_coupon` `USED` → `UNUSED`(CAS),写入 `couponReturnId`
3. 积分回退:`PointsAccountService.earn(buyer, points, "AFTERSALE_RETURN", aftersaleId, aftersaleNo)`,写入 `pointsReturn`
4. 写入 `business_aftersale_log` REFUND 日志

**退款失败处理**: 抛 `52504 MALL_REFUND_FAILED`,售后单保持在 `REFUNDING(2)` 状态,P 端可重试 audit(REFUNDING 状态被忽略,需 DBA 排查或新建售后单)。

#### 8.13.10 售后日志类型(`business_aftersale_log.log_type`)

`APPLY` / `APPROVE` / `REJECT` / `SHIP_BACK` / `REFUND` / `CANCEL`

---

## 九、points 域接口(P1 已落地 — 2026-07-13)

### 9.1 P1 落地范围

- ✅ 核心积分账户(CAS 乐观锁 + 流水审计)
- ✅ mall 联动 5 个调用点:`freeze`(下单) / `confirmConsume`(支付) / `release`(取消) / `earn`(售后返) / `earnFromOrder`(确认收货,本 P1 新增)
- ✅ C 端 3 接口:`/balance` / `/log/page` / `/calculate/deduction`
- ✅ 年度过期定时任务(`@Scheduled` 每年 1 月 1 日 2am)
- ⏸ 自助积分(P2 后续 milestone,需要 business_points_receipt 表 + 小票上传 + P 端审核 + OCR 占位)

### 9.2 路由清单

| 路由 | 方法 | 用途 | 鉴权 |
|---|---|---|---|
| `/api/points/balance` | POST | 查询当前用户积分余额 | Sa-Token |
| `/api/points/log/page` | POST | 积分流水分页 | Sa-Token |
| `/api/points/calculate/deduction` | POST | 抵扣试算(结算页调用) | Sa-Token |

### 9.3 `POST /api/points/balance` — 积分余额

**请求**:无 body(从 Sa-Token 解析 accountId)

**响应**:
```json
{
  "code": 0,
  "data": {
    "accountId": 100,
    "totalPoints": 600,
    "availablePoints": 350,
    "frozenPoints": 150,
    "expiredPoints": 100,
    "exchangeRate": 100,
    "deductCap": 0.30,
    "availableAmount": 3.50
  }
}
```

**字段语义**:
- `availablePoints`:可用积分(=totalPoints - frozenPoints - expiredPoints 业务约束)
- `frozenPoints`:冻结积分(下单未支付时预扣)
- `exchangeRate`:X 积分 = 1 元(默认 100,读 system_config.points_exchange_rate)
- `deductCap`:积分抵扣上限比例(默认 0.30,读 system_config.points_deduct_max_ratio)
- `availableAmount`:可用积分换算的人民币金额

**新用户首次调用**:账户不存在,返回全 0 字段(不主动创建账户)。

### 9.4 `POST /api/points/log/page` — 积分流水分页

**请求**:
```json
{
  "current": 1,
  "size": 20,
  "changeType": "ORDER_EARN",
  "dateFrom": "2026-01-01",
  "dateTo": "2026-12-31"
}
```

字段全部可选:`changeType` 不传查全部;`dateFrom/dateTo` 不传不限时间。

**响应**:
```json
{
  "code": 0,
  "data": {
    "records": [
      {
        "id": 1,
        "changeType": "ORDER_EARN",
        "changeAmount": 60,
        "beforeBalance": 290,
        "afterBalance": 350,
        "bizType": "ORDER",
        "bizNo": "MO260713123456",
        "expireDate": "2026-12-31",
        "remark": "订单MO260713123456完成获得60积分",
        "createTime": "2026-07-13 12:34:56"
      }
    ],
    "total": 1,
    "current": 1,
    "size": 20,
    "pages": 1
  }
}
```

### 9.5 `POST /api/points/calculate/deduction` — 抵扣试算

**请求**:
```json
{ "productAmount": 59.80, "couponAmount": 5.00 }
```

**响应**:
```json
{
  "code": 0,
  "data": {
    "pointsBalance": 500,
    "exchangeRate": 100,
    "deductCap": 0.30,
    "maxDeductPoints": 1640,
    "maxDeductAmount": 16.40,
    "suggestedDeductPoints": 500,
    "suggestedDeductAmount": 5.00
  }
}
```

**计算逻辑**(设计文档 §7.2):
- `maxDeductAmount = (productAmount - couponAmount) × deductCap` = `(59.80 - 5.00) × 0.30` = `16.44`(向下取整 16.40)
- `maxDeductPoints = maxDeductAmount × exchangeRate` = `1640`
- `suggestedDeductPoints = min(maxDeductPoints, pointsBalance)` = `min(1640, 500)` = `500`
- `suggestedDeductAmount = suggestedDeductPoints / exchangeRate` = `5.00`

> 结算页拿此响应渲染积分滑块;用户调整后,mall 下单传 `pointsDeductAmount`(单位元)给 `/api/mall/order/confirm` 与 `/api/mall/order/create`。

### 9.6 积分变更类型(`points_log.change_type`)

| change_type | 方向 | 触发场景 | 业务幂等 |
|---|---|---|---|
| `RECHARGE` | + | P 端手动充值 | uk_index(后续 P 端接口) |
| `SELF_SERVICE` | + | 自助小票审核通过(P2) | uk_index |
| `AFTERSALE_RETURN` | + | 售后退款时退回已用积分 | uk_index(biz_id=aftersaleId) |
| `ORDER_EARN` | + | 商城订单确认收货 | uk_index(biz_id=orderId) |
| `MALL_CONSUME` | - | 支付成功确认消费 | 不约束(由订单状态机幂等) |
| `FREEZE` | - | 下单时预扣 | 不约束(由 token 校验幂等) |
| `UNFREEZE` | + | 取消订单释放 | 不约束(由订单状态机幂等) |
| `EXPIRE` | - | 年末清零 | 不约束(biz_id 为 NULL) |

**幂等机制**:`uk_account_biz_change_tenant(account_id, biz_id, change_type, tenant_id)`。`biz_id` 为 NULL 时不生效(EXPIRE/MALL_CONSUME 等允许重复,由上层状态机保证幂等)。

### 9.7 错误码段位(`53xxx`)

| code | 名称 | 触发场景 |
|---|---|---|
| 53001 | POINTS_PARAM_INVALID | 参数校验失败 |
| 53002 | POINTS_ACCOUNT_NOT_FOUND | 积分账户不存在 |
| 53020 | POINTS_INSUFFICIENT | 可用积分不足(下单冻结时) |
| 53021 | POINTS_FROZEN_INSUFFICIENT | 冻结积分不足(支付确认时) |
| 53022 | POINTS_CONCURRENT_CONFLICT | CAS 失败(并发冲突,前端可重试) |
| 53023 | POINTS_DEDUCT_EXCEED_LIMIT | 积分抵扣超出上限 |
| 53040 | POINTS_BIZ_NOT_FOUND | 积分业务单不存在 |

### 9.8 system_config key 清单(points 域使用)

| key | 默认值 | 说明 |
|---|---|---|
| `points_exchange_rate` | 100 | X 积分 = 1 元 |
| `points_deduct_max_ratio` | 0.30 | 积分抵扣上限比例 |
| `points_earn_rate` | 1 | 每消费 1 元获得 X 积分 |
| `points_expire_months` | 12 | 积分过期月数(归一到当年 12-31) |

### 9.9 联动 mall 时序

| 触发点 | mall 调用 | 积分动作 | 流水 |
|---|---|---|---|
| 结算页 | `getBalance` | 读 availablePoints | (无) |
| 下单 | `freeze` | available -= points;frozen += points | FREEZE log(--) |
| 支付成功 | `confirmConsume` | frozen -= points(不回 available) | MALL_CONSUME log(--) |
| 取消订单 | `release` | frozen -= points;available += points | UNFREEZE log(++) |
| 确认收货 | `earnFromOrder` | available += earned;total += earned | ORDER_EARN log(++) + expire_date |
| 售后退款 | `earn` (changeType=AFTERSALE_RETURN) | available += points;total += points | AFTERSALE_RETURN log(++) |
| 年度过期 | (定时任务) | available -= actualExpired;expired += actualExpired | EXPIRE log(--) |

> mall 调用点均 try-catch 兜底,积分异常不阻塞主流程;`earnFromOrder` 用 `@Transactional(REQUIRES_NEW)` 独立事务,失败仅 log warn。

---

## 十、message 域接口(P1 已落地 — 2026-07-13)

### 10.1 P1 落地范围

- ✅ 本地站内消息表(`business_message_info`)+ 模板表(`business_message_template`,13 条预置)
- ✅ 5 个 C 端接口:`/page` `/detail` `/read` `/read/all` `/unread/count`
- ✅ 消息渠道策略模式骨架(`MessageChannelStrategy` + `WxSubscribeMessageStrategy` 占位,wxauth 落地后接入)
- ✅ 同大类 24h 内消息聚合(`is_aggregated`/`aggregate_id`)
- ✅ shop `MessageTriggerService` 双写改造:UDP 底座 Feign + 本地 `MessageService.sendMessage`
- ✅ mall 4 节点埋点:`ORDER_UNPAID` / `ORDER_PAID` / `ORDER_SHIPPED` / `ORDER_COMPLETED`
- ⏸ 微信订阅消息推送(P1 占位,wxauth 域落地后接入)
- ⏸ shop 调用点改造为 `SHOP_SCORE_UPDATE`/`SHOP_VIEW_MILESTONE`/`SHOP_FAVORITE_MILESTONE` 新 templateCode(P2)
- ⏸ aftersale / points 8 个埋点(P2)

### 10.2 路由清单

| 路由 | 方法 | 用途 | 鉴权 |
|---|---|---|---|
| `/api/message/page` | POST | C 端消息列表(主消息) | Sa-Token |
| `/api/message/detail` | POST | 消息详情(展开聚合子消息) | Sa-Token |
| `/api/message/read` | POST | 单条标记已读 | Sa-Token |
| `/api/message/read/all` | POST | 全部已读 | Sa-Token |
| `/api/message/unread/count` | POST | 未读数(按大类分桶) | Sa-Token |

### 10.3 `POST /api/message/page` — 消息列表

**请求**:
```json
{
  "messageCategory": "ORDER",
  "isRead": 0,
  "current": 1,
  "size": 20
}
```
所有字段可选:`messageCategory` 不传查全部大类;`isRead` 不传查全部状态。

**响应**:
```json
{
  "code": 0,
  "data": {
    "records": [
      {
        "id": 1,
        "messageCategory": "ORDER",
        "categoryText": "订单",
        "templateCode": "ORDER_PAID",
        "title": "您有新的订单消息",
        "content": "您的订单MO260713123456已支付成功,实付金额53.30元",
        "isRead": 0,
        "isAggregated": 0,
        "aggregateCount": 2,
        "bizType": "ORDER",
        "bizId": 100001,
        "bizNo": "MO260713123456",
        "createTime": "2026-07-13 12:34:56"
      }
    ],
    "total": 1,
    "current": 1,
    "size": 20,
    "pages": 1
  }
}
```

> 只返回主消息(`is_aggregated=0`),按 `createTime` 倒序。聚合的子消息通过 `aggregateCount` 字段展示数量,点击调用 `/detail` 展开。

### 10.4 `POST /api/message/detail` — 消息详情

**请求**:`{ "id": 1 }`

**响应**:
```json
{
  "code": 0,
  "data": {
    "mainMessage": { "id": 1, "title": "您有新的订单消息", "..." : "..." },
    "subMessages": [
      { "id": 2, "templateCode": "ORDER_SHIPPED", "title": "订单已发货", "..." : "..." },
      { "id": 3, "templateCode": "ORDER_COMPLETED", "title": "订单已完成", "..." : "..." }
    ]
  }
}
```

### 10.5 `POST /api/message/read` — 单条已读

**请求**:`{ "id": 1 }`  
**响应**:`{ "code": 0, "data": true }`

> 联动:标记主消息 + 所有 `aggregate_id=主ID` 的子消息已读。

### 10.6 `POST /api/message/read/all` — 全部已读

**请求**:`{}`  
**响应**:`{ "code": 0, "data": true }`

### 10.7 `POST /api/message/unread/count` — 未读数

**请求**:`{}`

**响应**:
```json
{
  "code": 0,
  "data": {
    "totalUnread": 5,
    "orderUnread": 2,
    "aftersaleUnread": 1,
    "shopUnread": 1,
    "activityUnread": 0,
    "systemUnread": 1
  }
}
```

> 只统计主消息(`is_aggregated=0`)未读数。前端可用此响应当消息中心 Tab 红点。

### 10.8 消息大类与模板清单(13 个预置)

| templateCode | 大类 | 标题 | 推送渠道 | 触发域(已接入) |
|---|---|---|---|---|
| `ORDER_UNPAID` | ORDER | 订单待支付 | 站内+微信 | mall `create` ✅ |
| `ORDER_PAID` | ORDER | 订单支付成功 | 站内+微信 | mall `confirmPayment` ✅ |
| `ORDER_SHIPPED` | ORDER | 订单已发货 | 站内+微信 | mall `ship` ✅ |
| `ORDER_COMPLETED` | ORDER | 订单已完成 | 站内+微信 | mall `confirmReceive` ✅ |
| `AFTERSALE_APPLIED` | AFTERSALE | 售后申请已提交 | 站内 | (P2) |
| `AFTERSALE_APPROVED` | AFTERSALE | 售后审核通过 | 站内+微信 | (P2) |
| `AFTERSALE_REFUND_ARRIVED` | AFTERSALE | 退款已到账 | 站内+微信 | (P2) |
| `SHOP_SCORE_UPDATE` | SHOP | 店铺评分更新 | 站内 | shop(P2 改 templateCode) |
| `SHOP_VIEW_MILESTONE` | SHOP | 浏览破百 | 站内 | shop(P2) |
| `SHOP_FAVORITE_MILESTONE` | SHOP | 收藏破百 | 站内 | shop(P2) |
| `ACTIVITY_NOTICE` | ACTIVITY | 活动通知 | 站内 | (P3 activity 域) |
| `POINTS_AUDIT_RESULT` | SYSTEM | 积分审核结果 | 站内+微信 | (P2 points 自助积分) |
| `SYSTEM_NOTICE` | SYSTEM | 系统通知 | 站内 | (P 端管理后台) |

### 10.9 聚合规则(ADR-015)

同 `account_id` + 同 `message_category` + 24 小时窗口内的消息自动聚合:
- 第 1 条消息:独立消息(`is_aggregated=0`)
- 第 2 条及之后:聚合到主消息(`is_aggregated=1`,`aggregate_id=主ID`)
- 主消息标题自动改为"您有新的{订单/售后/店铺/活动/系统}消息"

**示例**:用户同日下 3 个订单:
```
消息1 (id=1): ORDER_UNPAID  → 独立
消息2 (id=2): ORDER_PAID    → 聚合到 id=1
消息3 (id=3): ORDER_SHIPPED → 聚合到 id=1
列表展示:id=1 标题 "您有新的订单消息" aggregateCount=2
点击展开:看到 1+2+3 全部明细
```

### 10.10 错误码段位(`54xxx`)

| code | 名称 | 触发场景 |
|---|---|---|
| 54001 | MESSAGE_PARAM_INVALID | 参数校验失败 |
| 54002 | MESSAGE_NOT_FOUND | 消息不存在或无权访问 |
| 54003 | MESSAGE_ALREADY_READ | 消息已标记为已读 |
| 54004 | MESSAGE_PERMISSION_DENIED | 无权操作此消息 |
| 54020 | MESSAGE_TEMPLATE_NOT_FOUND | 模板不存在 |
| 54021 | MESSAGE_TEMPLATE_DISABLED | 模板已禁用 |
| 54040 | MESSAGE_SEND_FAILED | 消息发送失败 |

### 10.11 模板渲染约定

- 模板用 `{key}` 占位(如 `您的订单{orderNo}已支付成功`)
- sendMessage 通过 `String.replace` 渲染,未匹配占位符保留原文
- params Map 必须传业务字段:`orderNo` / `amount` / `payAmount` / `shippingCompany` / `shippingNo` / `bizId` / `bizType` / `bizNo`
- 模板表 `tenant_id=0` 全租户共享,DBA 可改 tenant_id 分租户

### 10.12 联动 mall 时序

| 触发点 | mall 方法 | templateCode | params |
|---|---|---|---|
| 下单 | `create` | ORDER_UNPAID | orderNo, amount, bizId, bizType=ORDER |
| 支付回调 | `confirmPayment` | ORDER_PAID | orderNo, payAmount, bizId, bizType=ORDER |
| P 端发货 | `ship` | ORDER_SHIPPED | orderNo, shippingCompany, shippingNo, bizId, bizType=ORDER |
| 确认收货 | `confirmReceive` | ORDER_COMPLETED | orderNo, bizId, bizType=ORDER |

> mall 4 节点 try-catch 兜底,消息发送失败不阻塞订单主流程。

### 10.13 shop 双写说明

`shop/service/impl/MessageTriggerServiceImpl`:
- **UDP 底座 Feign**:保留,底座管其他渠道(短信/邮件)
- **本地 message 域**:新增双写,写站内消息表
- 两路独立 try-catch,任一失败不阻塞另一路

**兼容**:shop 现有 bizType(`SHOP_REVIEW`/`SHOP_VIEW_BREAK_n`/`SHOP_FAVORITE_BREAK_n`)不在 13 个预置模板中,本地 sendMessage 会跳过本地写库(仅 Feign 调用)。P2 改造 shop 调用点为新 templateCode 后,本地写库才会生效。

---

## 十一、complaint 域接口(P1 已落地 — 2026-07-13)

> 投诉建议处置:C 端用户反馈 + P 端运营处置工作流。设计文档:[详细设计/complaint/](../../../详细设计/complaint/)。
> **核心特性**:Redis 5s 防双击 / 状态机 CAS / COMPLAINT 大类消息联动。
> **状态机**:`PENDING(0) ──P端回复──→ REPLIED(1) ──P端关闭──→ CLOSED(2)`(用户追加回复不变状态)。
> **错误码段**:55xxx(`ComplaintErrorCode`)。

### 11.1 投诉类型矩阵

| complaintType | 名称 | 说明 |
|---|---|---|
| 1 | 服务态度 | 店铺/平台工作人员态度问题 |
| 2 | 产品质量 | 商品/服务质量问题 |
| 3 | 环境卫生 | 店铺环境/卫生条件问题 |
| 4 | 价格问题 | 价格欺诈/不合理 |
| 5 | 其他 | 未归类的投诉 |

> 投诉来源:`HOME`(首页)/`MAP`(地图页)。`shopId=null` 表示投诉平台,非 null 表示投诉具体店铺。

### 11.2 C 端接口(`/api/complaint/**`)

#### POST `/api/complaint/create` — 提交投诉

```json
// Request
{
  "shopId": null,             // 可选,null=投诉平台
  "complaintType": 2,         // 必填 1-5
  "complaintSource": "HOME",  // 可选,默认 HOME
  "content": "商品质量有问题",  // 必填 ≤200 汉字
  "imageAnnexNums": ["complaint_100_1689300000001"]   // 可选,最多3个 annex_num(FileHub 上传后返回)
}
// Response
{
  "code": 200,
  "data": {
    "complaintId": 1,
    "complaintType": 2,
    "complaintTypeText": "产品质量",
    "complaintStatus": 0,
    "complaintStatusText": "待处理",
    "shopName": null,
    "createTime": "2026-07-13 17:00:00"
  }
}
```

**Redis 防双击**:5s 内同账号同类型重复提交 → `COMPLAINT_SUBMIT_TOO_FAST(55009)`。
**ADR-018**:用户提交投诉不发消息通知自己。

#### POST `/api/complaint/my/page` — 历史列表(仅自己)

```json
// Request(C 端:accountId 自动从 token 取,不接受外部传入)
{ "complaintStatus": null, "complaintType": null, "current": 1, "size": 10 }
// Response.records[]
{
  "complaintId": 1,
  "shopId": null, "shopName": null,
  "complaintType": 2, "complaintTypeText": "产品质量",
  "complaintSource": "HOME",
  "complaintStatus": 1, "complaintStatusText": "已回复",
  "content": "商品质量有问题",
  "imageUrls": ["https://filehub.../complaint_100.jpg"],
  "replyCount": 1,
  "isOverdue": false,
  "createTime": "2026-07-13 17:00:00",
  "handleTime": "2026-07-13 18:00:00"
}
```

#### POST `/api/complaint/detail` — 详情(含回复列表)

`Request: { "id": 1 }`

```json
// Response(主信息 + replies[] 按 create_time ASC)
{
  "complaintId": 1, ...
  "replies": [
    { "replyId": 1, "replyContent": "已改进", "replyType": "ADMIN", "replyUser": 1001, "replyTime": "..." },
    { "replyId": 2, "replyContent": "希望尽快", "replyType": "USER", "replyUser": 100, "replyTime": "..." }
  ]
}
```

> C 端详情强制校验归属:`accountId != currentAccountId` → `COMPLAINT_PERMISSION_DENIED(55008)`。

#### POST `/api/complaint/reply` — 用户追加回复

```json
// Request(complaintId 必填,replyContent 必填 ≤200)
{ "complaintId": 1, "replyContent": "希望尽快改进" }
// Response: { "code": 200, "data": true }
```

**规则**:CLOSED 状态不能追加(`COMPLAINT_ALREADY_CLOSED`);reply_count+1,状态不变;不发 P 端通知。

### 11.3 P 端接口(`/api/admin/complaint/**`)

#### POST `/api/admin/complaint/page` — P 端列表

```json
// Request(全字段可选)
{
  "complaintStatus": 0,    // 0/1/2
  "complaintType": null,   // 1-5
  "shopId": null,
  "isOverdue": null,       // P2 xxl-job 标记后生效,P1 恒为 0
  "keyword": "",           // 模糊匹配 content
  "current": 1, "size": 20
}
```

> P 端 records 额外含 `accountId` 字段。

#### POST `/api/admin/complaint/detail` — P 端详情

`Request: { "id": 1 }` → 同 C 端详情结构 + `accountId` 字段。

#### POST `/api/admin/complaint/reply` — P 端回复

```json
// Request
{ "complaintId": 1, "replyContent": "非常抱歉..." }
// Response: { "code": 200, "data": true }
```

**状态机 CAS**:
- 当前=PENDING → 状态变 REPLIED + handle_user/handle_time + reply_count+1
- 当前=REPLIED → 状态不变 + handle_user/handle_time + reply_count+1
- 当前=CLOSED → `COMPLAINT_ALREADY_CLOSED`

**消息联动**:触发 `COMPLAINT_REPLY` 模板(C 端用户收到,C 端消息中心按 24h 同大类聚合)。

#### POST `/api/admin/complaint/close` — 标记已处理

```json
// Request
{ "complaintId": 1 }
// Response: { "code": 200, "data": true }
```

**状态机 CAS**:仅 REPLIED → CLOSED;其他状态 → `COMPLAINT_STATUS_MISMATCH(55005)`。
**消息联动**:触发 `COMPLAINT_CLOSED` 模板。

### 11.4 错误码(55xxx 段)

| 错误码 | 常量名 | 触发场景 |
|---|---|---|
| 55001 | COMPLAINT_NOT_FOUND | 投诉记录不存在 |
| 55002 | COMPLAINT_PARAM_INVALID | 参数校验失败 |
| 55003 | COMPLAINT_IMAGE_LIMIT_EXCEEDED | 图片 > 3 张 |
| 55004 | COMPLAINT_CONTENT_TOO_LONG | 内容 > 200 汉字 |
| 55005 | COMPLAINT_STATUS_MISMATCH | 状态机 CAS 失败(如非 REPLIED 尝试 close) |
| 55006 | COMPLAINT_ALREADY_CLOSED | CLOSED 状态再 reply |
| 55007 | COMPLAINT_REPLY_EMPTY | 回复内容为空 |
| 55008 | COMPLAINT_PERMISSION_DENIED | C 端访问非自己的投诉 |
| 55009 | COMPLAINT_SUBMIT_TOO_FAST | 5s Redis 防双击 |
| 55010 | COMPLAINT_SHOP_NOT_FOUND | shopId 跨租户/不存在 |

### 11.5 P2 待办

- **超时检测 job**:P1 未实现,`is_overdue` 字段恒为 0。P2 接入 xxl-job 后激活,每小时扫描 48h 未回复的 PENDING 投诉,标记 is_overdue=1。
- **P 端超时提醒消息**:P1 不推送(无 P 端消息中心);P2 视工作台需求决定。

---

## 十二、P 端店铺分类管理(`/api/admin/shop/category/**`)(V2.0 / 2026-07-14)

> P 端店铺分类 CRUD,与 C 端/B 端只读 `ShopCategoryController` 分离。V1.8 起 `categoryIcon` 字段语义变更为 annex_num(FileHub):Request 字段为 `categoryIconAnnexNum`,Response 字段为 `categoryIconUrl`(Service 自动兑换)。V1.12 起新增**地图点位图标**字段 `mapPointIcon`(annex_num 同款策略),Request 字段为 `mapPointIconAnnexNum`,Response 字段为 `mapPointIconUrl`(Service 与 `categoryIconUrl` 共用一次 FileHub 批量兑换);两类图标独立配置、互不影响,详情/树/搜索均同时返回两个 URL。

### 12.1 落地范围

| 接口 | 路径 | 用途 |
|---|---|---|
| 创建分类 | `POST /api/admin/shop/category/create` | P 端新增分类(一级/多级) |
| 更新分类 | `POST /api/admin/shop/category/update` | 改名/换父/调级,含防环校验 |
| 分类详情 | `POST /api/admin/shop/category/detail` | 含 parentName |
| 批量删除 | `POST /api/admin/shop/category/batchDelete` | 级联子分类 + 关联店铺检查 |
| 分类树 | `POST /api/admin/shop/category/tree` | P 端树形展示 |
| 关键词搜索 | `POST /api/admin/shop/category/search` | 按 keyword/level 过滤 |

### 12.2 接口契约

#### POST `/api/admin/shop/category/create` — 创建分类

**使用场景**:P 端「店铺分类管理」页点击「新增分类」按钮,弹窗填写分类名/图标/父级/排序后提交。一级分类 `parentId=0`,多级分类 `parentId=已有分类ID`。

```json
// Request
{
  "categoryName": "火锅烤肉",
  "parentId": 1,                          // 0=一级分类;非 0 时父级必须存在
  "categoryIconAnnexNum": "ANN_20260715_a1b2",  // 分类图标 annex_num,≤64 字符
  "mapPointIconAnnexNum": "ANN_20260715_map_a1b2",  // V1.12 新增,地图点位图标 annex_num,≤64 字符
  "description": "含火锅、烤肉、烧烤等高温烹饪餐饮",  // ≤100 汉字/200 字符
  "categorySort": 50                      // 越大越靠前
}
// Response
{ "code": 0, "data": 1234 }   // 新分类 ID
```

**前端交互建议**:
- 分类名必填,前端做 ≤20 字符长度校验(后端校验 ≤100 汉字)
- 父级选择器用 `/tree` 接口加载,显示 `categoryName (L1/L2/...)` 层级提示
- 排序权重提示「数字越大越靠前,默认 0」
- **两类图标独立上传**:先调 FileHub `POST /filehub/tbFileRelation/upload`(详见 2.7)拿到 `annex_num`,分别填到 `categoryIconAnnexNum`(分类管理/选择器用)与 `mapPointIconAnnexNum`(地图落点 marker 用);不能直接传 URL
- **地图点位图标建议**:与分类图标视觉风格区分(如地图点位使用更小尺寸 + 透明背景 + 带锚点的 pin 样式),前端在分类管理弹窗提供两个独立上传位

#### POST `/api/admin/shop/category/update` — 更新分类

**使用场景**:P 端分类树点击节点「编辑」,可改名/换父级/调图标/调排序/改说明。换父级时后端做防环校验(不能把自己挂到自己的子树下面)。

```json
// Request
{
  "id": 1234,
  "categoryName": "火锅烤肉(更新)",
  "parentId": 1,
  "categoryIconAnnexNum": "ANN_20260715_c3d4",  // 可空;为空时不清空已有图标(V1.8 P0 修复)
  "mapPointIconAnnexNum": "ANN_20260715_map_c3d4",  // V1.12 新增,可空;同款 P0 字段级更新规则
  "description": "更新后的说明",
  "categorySort": 60
}
// Response
{ "code": 0, "data": true }
```

**防环规则**:若 `newParentId` 是 `id` 的子孙节点,抛 `SHOP_CATEGORY_ADMIN_PARENT_CYCLE(50804)`。
**level 自动重算**:换父级后,该节点及其所有子孙的 `categoryLevel` 会被递归重算(父级 level + 1)。
**字段级更新(V1.8 / V1.12)**:`categoryIconAnnexNum` 与 `mapPointIconAnnexNum` 任一为 null/空时,**不会清空** DB 中已有的对应 annex_num;前端做"只改某字段"的更新时可以放心省略该字段。

#### POST `/api/admin/shop/category/detail` — 分类详情

**使用场景**:P 端编辑弹窗回显初始数据;含 `parentName` 便于显示父级名称。

```json
// Request
{ "id": 1234 }
// Response
{
  "code": 0,
  "data": {
    "id": 1234,
    "categoryName": "火锅烤肉",
    "parentId": 1,
    "parentName": "餐饮美食",
    "categoryLevel": 2,
    "categoryIconUrl": "https://filehub.../hotpot.png",   // Service 自动调 FileHub 兑换 annex_num → URL
    "mapPointIconUrl": "https://filehub.../map-hotpot.png",  // V1.12 新增,地图点位图标 URL
    "description": "...",
    "categorySort": 50
  }
}
```

#### POST `/api/admin/shop/category/batchDelete` — 批量删除

**使用场景**:P 端分类树勾选多个节点后点「批量删除」。后端先递归展开所有子孙节点,再做关联店铺检查(任一节点被店铺引用则全部拒绝)。

```json
// Request
{ "ids": [1234, 1235, 1236] }
// Response
{ "code": 0, "data": true }
```

**关联检查**:若被删分类(含子孙)下有 `del_flag=0` 的店铺引用,抛 `SHOP_CATEGORY_ADMIN_IN_USE(50805)`。
**级联规则**:删除时把 `ids` 展开后的全部节点(含子孙)逻辑删除(`del_flag=1`),事务保证。

**前端交互建议**:
- 删除前弹确认框「将删除 N 个分类及其子分类,此操作不可撤销」
- `IN_USE` 错误时提示「分类下有店铺引用,请先迁移店铺到其他分类」

#### POST `/api/admin/shop/category/tree` — 分类树

**使用场景**:P 端分类管理页左侧树形导航;新增/编辑弹窗的父级选择器。

```json
// Request(无 body 或空 {})
// Response
{
  "code": 0,
  "data": [
    {
      "id": 1, "categoryName": "餐饮美食", "parentId": 0, "categoryLevel": 1,
      "categoryIconUrl": null, "mapPointIconUrl": null, "description": null, "categorySort": 1,
      "children": [
        { "id": 11, "categoryName": "火锅烤肉", "parentId": 1, "categoryLevel": 2, ... },
        { "id": 12, "categoryName": "快餐简餐", "parentId": 1, "categoryLevel": 2, ... }
      ]
    },
    { "id": 2, "categoryName": "酒店住宿", ... }
  ]
}
```

**排序**:树节点按 `categorySort DESC, id ASC` 排序。

#### POST `/api/admin/shop/category/search` — 关键词搜索

**使用场景**:P 端分类管理页顶部搜索框,按名称模糊匹配 + 按层级过滤;不分页返回全部(分类数据量小)。

```json
// Request
{
  "keyword": "火锅",     // 模糊匹配 categoryName,可空
  "categoryLevel": 2,   // 1/2/3,null=全部
  "current": 1, "size": 50
}
// Response: PageResult<ShopCategoryTreeNode>   // 字段同 3.3.1,含 categoryIconUrl + mapPointIconUrl(V1.12)
```

### 12.3 错误码(508xx 段)

| 错误码 | 常量名 | 触发场景 | 前端提示 |
|---|---|---|---|
| 50801 | SHOP_CATEGORY_ADMIN_NOT_FOUND | 分类不存在/已删除 | 「分类不存在或已被删除」 |
| 50802 | SHOP_CATEGORY_ADMIN_PARENT_NOT_FOUND | parentId 指向不存在的分类 | 「父级分类不存在」 |
| 50803 | SHOP_CATEGORY_ADMIN_PARENT_SELF | parentId == id(挂到自己下面) | 「不能将分类设为自身的子分类」 |
| 50804 | SHOP_CATEGORY_ADMIN_PARENT_CYCLE | 换父级导致环 | 「不能将分类挂到其子分类下,会形成环」 |
| 50805 | SHOP_CATEGORY_ADMIN_IN_USE | 删除时被店铺引用 | 「分类下有店铺引用,请先迁移」 |
| 50806 | SHOP_CATEGORY_ADMIN_NAME_TOO_LONG | 分类名 > 100 汉字 | 「分类名过长」 |
| 50807 | SHOP_CATEGORY_ADMIN_DESC_TOO_LONG | 说明 > 200 字符 | 「分类说明过长」 |

### 12.4 联调时序

```
P 端进入分类管理页
  │
  ├─ 加载树:POST /api/admin/shop/category/tree → 渲染左侧树
  │
  ├─ 点击「新增」按钮
  │   └─ 弹窗填写 → POST /create → 成功后刷新树
  │
  ├─ 点击节点「编辑」
  │   ├─ POST /detail 回显
  │   └─ 修改后 POST /update → 成功后刷新树
  │
  └─ 勾选节点「批量删除」
      ├─ 确认弹窗 → POST /batchDelete
      ├─ 失败 IN_USE → 提示迁移店铺
      └─ 成功 → 刷新树
```

---

## 十三、P 端店铺管理(`/api/admin/shop/**`)(V2.0 / 2026-07-14)

> P 端管理员直增店铺(默认禁用)+ 启用/禁用/删除 CAS 状态机 + 禁用态商品管理;与 B 端 `/api/shop/manage/**` 路径分离。

### 13.1 落地范围(11 接口)

| # | 接口 | 路径 | 用途 |
|---|---|---|---|
| 1 | 直增店铺 | `POST /api/admin/shop/create` | P 端创建(默认 status=0 禁用) |
| 2 | 编辑店铺 | `POST /api/admin/shop/update` | 仅禁用态可编辑核心字段 |
| 3 | 分页列表 | `POST /api/admin/shop/page` | 按 name/category/status/区域过滤 |
| 4 | 店铺详情 | `POST /api/admin/shop/detail` | 含商品 + 评价聚合 |
| 5 | 启用 | `POST /api/admin/shop/enable` | CAS 0→1 |
| 6 | 禁用 | `POST /api/admin/shop/disable` | CAS 1→0,同步下架所有商品 |
| 7 | 删除 | `POST /api/admin/shop/delete` | 仅禁用态可删,逻辑删除 |
| 8 | 创建商品 | `POST /api/admin/shop/product/create` | 需店铺禁用态 |
| 9 | 商品分页 | `POST /api/admin/shop/product/page` | 按上下架状态过滤 |
| 10 | 编辑商品 | `POST /api/admin/shop/product/update` | 仅下架态可编辑 |
| 11 | 商品上下架 | `POST /api/admin/shop/product/status` | CAS 0↔1 |

### 13.2 状态机(CAS 乐观锁)

```
店铺 status:
  ┌────────┐ enable  ┌────────┐ disable  ┌────────┐
  │ 0 禁用 │ ──────► │ 1 启用 │ ────────► │ 0 禁用 │
  └────────┘         └────────┘           └────────┘
      │                                          │
      │ delete (仅 0 可删)                       │
      ▼                                          │
  del_flag=1  ←─────────────────────────────────┘
                 (禁用后才能删除)

商品 product_status:
  ┌────────┐ 上架  ┌────────┐ 下架  ┌────────┐
  │ 0 下架 │ ────► │ 1 上架 │ ────► │ 0 下架 │
  └────────┘       └────────┘       └────────┘
      │                                  │
      │ update(仅 0 可编辑)              │
      ▼                                  │
  修改字段 ──────────────────────────────┘
```

**核心约束**:
- 店铺 `status=1`(启用)时:**不可编辑核心字段、不可删除、不可管理商品** → 抛 `SHOP_ADMIN_NOT_DISABLED_CANNOT_MANAGE_PRODUCT(50906)`
- 商品 `product_status=1`(上架)时:**不可编辑** → 抛 `SHOP_ADMIN_PRODUCT_NOT_EDITABLE(50907)`
- 禁用店铺:同步把所有 `product_status=1` 的商品下架(事务)

### 13.3 接口契约

#### POST `/api/admin/shop/create` — 直增店铺

**使用场景**:P 端管理员在「店铺管理」页点击「新增店铺」,填写店铺信息后提交。与 B 端入驻流程不同:P 端直增跳过入驻审核,但默认 `status=0`(禁用),需手动启用后 C 端才可见。

```json
// Request
{
  "shopName": "社区便民超市",
  "categoryId": 6,
  "annexNum": "shop_photos_2001",       // FileHub 附件批次号(前端先上传图片拿到)
  "address": {
    "province": "北京市", "city": "北京市", "district": "朝阳区",
    "detailAddress": "建国路 100 号",
    "longitude": 116.481028, "latitude": 39.980018
  },
  "contactPerson": "王五",
  "contactPhone": "13800000003",
  "shopPhone": "010-88880004",
  "description": "社区便民超市,日常用品齐全",
  "businessHours": {                    // BusinessHoursDTO,复用入驻结构
    "hours": [
      { "weekDay": 1, "isAllDay": false, "timeSlots": [{ "start": "08:00", "end": "22:00" }] },
      ...
    ]
  }
}
// Response
{ "code": 0, "data": 2001 }   // 新店铺 ID
```

**前端交互建议**:
- 图片上传:先调 `/api/file/upload` 拿 `annexNum`,再提交本接口
- 地图选点:调 `/api/location/reverse/geo` 由经纬度反解省市区
- 营业时间:复用 B 端入驻的 `BusinessHoursUI` 组件
- 提交成功后提示「店铺已创建(默认禁用),请添加商品后启用」

#### POST `/api/admin/shop/update` — 编辑店铺

**使用场景**:P 端店铺详情页修改核心字段。**仅 `status=0`(禁用)时可编辑**,启用态需先禁用。

```json
// Request
{
  "shopId": 2001, "version": 3,         // version 用于 CAS 乐观锁
  "shopName": "社区便民超市(改名)",
  "categoryId": 6,
  "annexNum": "shop_photos_2001_v2",
  "address": { ... },
  "contactPerson": "王五", "contactPhone": "13800000003",
  "shopPhone": "010-88880004",
  "description": "更新后的说明",
  "businessHours": { ... }
}
// Response
{ "code": 0, "data": true }
```

**CAS 冲突**:若 `version` 不匹配,抛 `SHOP_ADMIN_CONCURRENT_UPDATE(50906)` → 前端提示「该店铺已被他人修改,请刷新后重试」。

#### POST `/api/admin/shop/page` — 分页列表

**使用场景**:P 端「店铺管理」列表页,支持按名称/分类/状态/区域组合过滤。

```json
// Request
{
  "shopName": "便民",        // 模糊匹配,可空
  "categoryId": 6,          // 可空
  "status": 0,              // null=全部 / 0=禁用 / 1=启用
  "province": "北京市",      // 可空
  "city": null, "district": null,
  "departmentId": null,     // 社区过滤,可空
  "current": 1, "size": 20
}
// Response: PageResult<ShopAdminDetailResponse>
```

#### POST `/api/admin/shop/detail` — 店铺详情

**使用场景**:P 端点击列表行进入详情页;聚合店铺基础信息 + 商品统计(onlineCount/offlineCount) + 评价统计(avgScore/reviewCount)。

```json
// Request
{ "shopId": 2001 }
// Response
{
  "code": 0,
  "data": {
    "shopId": 2001, "shopName": "...", "categoryId": 6, "status": 0,
    "shopImageUrls": ["https://filehub.../shop_2001_1.jpg", "https://filehub.../shop_2001_2.jpg"],
    "address": { ... }, "contactPerson": "...",
    "version": 3,
    "products": {
      "onlineCount": 2, "offlineCount": 1,
      "records": [ { "productId": 101, "productName": "...", "sellPrice": 28.00, "productStatus": 1 } ]
    },
    "reviews": {
      "avgScore": 4.6, "reviewCount": 5,
      "records": [ { "reviewId": 301, "score": 5.0, "content": "...", "createTime": "..." } ]
    }
  }
}
```

> 注:`shopImageUrls` 由 Service 按 `shop_info.annex_num` 批量调 FileHub 兑换;原 annex_num 不直接暴露给前端。

#### POST `/api/admin/shop/enable` — 启用店铺

**使用场景**:P 端详情页或列表行操作「启用」。CAS `eq(status, 0).set(status, 1)`。

```json
// Request
{ "shopId": 2001 }
// Response
{ "code": 0, "data": true }
```

**状态不匹配**:若当前已启用,affected==0 → 抛 `SHOP_ADMIN_STATUS_MISMATCH(50903)` → 前端提示「店铺已是启用状态」并刷新。

#### POST `/api/admin/shop/disable` — 禁用店铺

**使用场景**:P 端「禁用」操作。CAS `eq(status, 1).set(status, 0)`,同步下架所有上架商品。

```json
// Request
{ "shopId": 2001 }
// Response
{ "code": 0, "data": true }
```

**副作用**:该店铺下所有 `product_status=1` 的商品被下架(置 0);C 端立即不可见该店铺及其商品。

#### POST `/api/admin/shop/delete` — 删除店铺

**使用场景**:P 端「删除」按钮。**仅 `status=0`(禁用)可删**,逻辑删除(`del_flag=1`)。

```json
// Request
{ "shopId": 2001 }
// Response
{ "code": 0, "data": true }
```

**约束**:启用态删除抛 `SHOP_ADMIN_DELETE_ONLY_WHEN_DISABLED(50904)` → 前端提示「请先禁用店铺再删除」。

#### POST `/api/admin/shop/product/create` — 创建商品

**使用场景**:P 端店铺详情页「添加商品」。**前置校验**:店铺必须 `status=0`(禁用),否则抛 `NOT_DISABLED_CANNOT_MANAGE_PRODUCT`。

```json
// Request
{
  "shopId": 2001,
  "productName": "矿泉水 550ml",
  "productType": 0,           // 0-实物 1-服务
  "sellPrice": 2.00,
  "annexNum": "product_201",  // 商品图(FileHub 批次号)
  "productDetail": "农夫山泉"
}
// Response
{ "code": 0, "data": 201 }
```

**默认状态**:新建商品 `product_status=0`(下架),需手动上架。

#### POST `/api/admin/shop/product/page` — 商品分页

```json
// Request
{
  "shopId": 2001,
  "productStatus": null,   // null=全部 / 0=下架 / 1=上架
  "keyword": "矿泉",        // 模糊匹配 productName
  "current": 1, "size": 20
}
// Response: PageResult<ShopProductDO>
```

#### POST `/api/admin/shop/product/update` — 编辑商品

**使用场景**:P 端商品列表行「编辑」。**仅 `product_status=0`(下架)可编辑**。

```json
// Request
{
  "productId": 201, "shopId": 2001,
  "productName": "矿泉水 550ml(改名)",
  "sellPrice": 2.50,
  "annexNum": "product_201_v2",
  "productDetail": "农夫山泉,新包装"
}
// Response
{ "code": 0, "data": true }
```

#### POST `/api/admin/shop/product/status` — 商品上下架

**使用场景**:P 端商品列表行「上架/下架」开关。CAS `eq(product_status, fromStatus).set(product_status, toStatus)`。

```json
// Request
{ "productId": 201, "fromStatus": 0, "toStatus": 1 }   // 0→1 上架
// Response
{ "code": 0, "data": true }
```

**状态不匹配**:若 `fromStatus` 与实际不符,affected==0 → 抛 `SHOP_ADMIN_STATUS_MISMATCH` → 前端提示并刷新当前行。

### 13.4 错误码(509xx 段)

| 错误码 | 常量名 | 触发场景 | 前端提示 |
|---|---|---|---|
| 50901 | SHOP_ADMIN_NOT_FOUND | 店铺不存在 | 「店铺不存在」 |
| 50902 | SHOP_ADMIN_STATUS_NOT_EDITABLE | 启用态尝试编辑 | 「请先禁用店铺再编辑」 |
| 50903 | SHOP_ADMIN_STATUS_MISMATCH | CAS 失败(状态已变) | 「状态已变更,请刷新后重试」 |
| 50904 | SHOP_ADMIN_DELETE_ONLY_WHEN_DISABLED | 启用态删除 | 「请先禁用店铺再删除」 |
| 50905 | SHOP_ADMIN_NOT_DISABLED_CANNOT_MANAGE_PRODUCT | 启用态管理商品 | 「请先禁用店铺再管理商品」 |
| 50906 | SHOP_ADMIN_CONCURRENT_UPDATE | version CAS 冲突 | 「该店铺已被他人修改,请刷新」 |
| 50907 | SHOP_ADMIN_PRODUCT_NOT_EDITABLE | 上架态编辑商品 | 「请先下架商品再编辑」 |
| 50908 | SHOP_ADMIN_PRODUCT_NOT_FOUND | 商品不存在 | 「商品不存在」 |

### 13.5 联调时序(P 端直增店铺完整流程)

```
P 端管理员新增店铺
  │
  ├─ 1. 上传店铺图片 → /api/file/upload → 拿 annexNum
  ├─ 2. POST /api/admin/shop/create → 拿 shopId(status=0 禁用)
  │
  ├─ 3. 进入店铺详情(禁用态)
  │   ├─ POST /api/admin/shop/detail → 回显
  │   ├─ 添加商品:
  │   │   ├─ 上传商品图 → annexNum
  │   │   ├─ POST /product/create(product_status=0 下架)
  │   │   └─ POST /product/status(0→1 上架)
  │   └─ 重复添加多个商品
  │
  ├─ 4. 启用店铺:POST /api/admin/shop/enable(status 0→1)
  │   └─ C 端立即可见该店铺及其上架商品
  │
  └─ 5. 后续维护:
      ├─ 禁用店铺 → 同步下架所有商品 → 可编辑核心字段
      ├─ 编辑商品 → 先下架 → 改字段 → 再上架
      └─ 删除店铺 → 先禁用 → 再删除
```

---

## 十四、社区活动 V3.0(`/api/activity/**` + `/api/admin/activity/**`)(2026-07-14)

> 2 态状态机(0-待发布 1-已发布);C 端按 `departmentId` 过滤卡片列表;P 端 7 接口管理。

### 14.1 落地范围

| 端 | 接口 | 路径 | 用途 |
|---|---|---|---|
| C | 卡片列表 | `GET /api/activity/card/list?departmentId=100` | 首页/社区页展示(LIMIT 4) |
| C | 活动详情 | `POST /api/activity/detail` | 详情页 |
| P | 创建 | `POST /api/admin/activity/create` | 新建(默认 status=0 待发布) |
| P | 编辑 | `POST /api/admin/activity/update` | 仅 PENDING 可改 |
| P | 发布 | `POST /api/admin/activity/publish` | CAS 0→1 |
| P | 下线 | `POST /api/admin/activity/offline` | CAS 1→0 |
| P | 删除 | `POST /api/admin/activity/delete` | 仅 PENDING 可删 |
| P | 分页 | `POST /api/admin/activity/page` | P 端列表 |
| P | 详情 | `POST /api/admin/activity/detail` | P 端详情(含全部字段) |

### 14.2 状态机

```
┌──────────┐ publish  ┌──────────┐ offline  ┌──────────┐
│ 0 待发布 │ ────────► │ 1 已发布 │ ────────► │ 0 待发布 │
└──────────┘           └──────────┘           └──────────┘
     │                       │
     │ delete                │ (不能删,需先 offline)
     ▼
  del_flag=1
```

**规则**:
- **编辑/删除**:仅 `status=0`(待发布)可操作
- **发布/下线**:CAS,affected==0 幂等返回 true(不抛异常)
- **C 端可见性**:仅 `status=1` 的活动在 C 端卡片列表可见

### 14.3 C 端接口

#### GET `/api/activity/card/list?departmentId=100` — 卡片列表

**使用场景**:C 端小程序首页「社区活动」板块,或社区页顶部 banner;按当前用户所在社区过滤,展示最近 4 条已发布活动。

```http
GET /api/activity/card/list?departmentId=100
satoken: xxxx
```

```json
// Response
{
  "code": 0,
  "data": [
    {
      "id": 6004,
      "title": "周末便民集市",
      "departmentName": "朝阳社区",
      "address": "社区东侧广场",
      "coverImageUrl": "https://filehub.example.com/act_6004_cover.jpg",
      "startTime": "2026-07-16 08:00:00",
      "endTime": "2026-07-17 12:00:00"
    }
  ]
}
```

**排序**:`sort_weight DESC, start_time DESC`,LIMIT 4。
**departmentId 为 null 时**:兜底返回租户级活动(不限社区)。

#### POST `/api/activity/detail` — 活动详情

**使用场景**:C 端点击卡片进入详情页,展示完整内容(含富文本)。

```json
// Request
{ "id": 6004 }
// Response
{
  "code": 0,
  "data": {
    "id": 6004, "title": "周末便民集市",
    "departmentId": 100, "departmentName": "朝阳社区",
    "address": "社区东侧广场",
    "coverImageUrl": "...",
    "content": "<p>蔬果/日用品/手工艺品,40+ 摊位。</p><p>周六周日 8:00-12:00。</p>",
    "startTime": "2026-07-16 08:00:00",
    "endTime": "2026-07-17 12:00:00",
    "status": 1, "statusText": "已发布"
  }
}
```

### 14.4 P 端接口

#### POST `/api/admin/activity/create` — 创建活动

**使用场景**:P 端「活动管理」页点击「新建活动」,填写表单后保存草稿(待发布)。

```json
// Request
{
  "title": "周末社区广场舞活动",      // ≤30 字符
  "departmentId": 100,
  "departmentName": "朝阳社区",      // 前端传(HeaderContext 无 departmentName)
  "address": "朝阳区文化广场",
  "coverAnnexNum": "act_cover_6001_1689300000001",  // FileHub 上传后返回的 annex_num,可空
  "content": "<p>每周六晚 7 点...</p>",   // 富文本 HTML
  "startTime": "2026-07-17 19:00:00",
  "endTime": "2026-07-17 21:00:00",
  "sortWeight": 100
}
// Response
{ "code": 0, "data": 6001 }
```

**时间校验**:`endTime > startTime`,否则抛 `ACTIVITY_TIME_INVALID(56002)`。

#### POST `/api/admin/activity/update` — 编辑活动

**使用场景**:P 端活动列表行「编辑」。**仅 `status=0`(待发布)可编辑**。

```json
// Request
{ "id": 6001, "title": "...", "departmentId": 100, ... }
// Response
{ "code": 0, "data": true }
```

**约束**:已发布状态编辑抛 `ACTIVITY_STATUS_CANNOT_EDIT(56003)` → 前端提示「请先下线再编辑」。

#### POST `/api/admin/activity/publish` — 发布活动

**使用场景**:P 端列表行「发布」按钮。CAS `eq(status, 0).set(status, 1)`。

```json
// Request
{ "id": 6001 }
// Response
{ "code": 0, "data": true }
```

**幂等**:已发布状态再 publish,affected==0,返回 true(不抛异常)。
**生效后**:C 端 `/api/activity/card/list` 立即可见。

#### POST `/api/admin/activity/offline` — 下线活动

**使用场景**:P 端列表行「下线」按钮。CAS `eq(status, 1).set(status, 0)`。

```json
// Request
{ "id": 6001 }
// Response
{ "code": 0, "data": true }
```

**生效后**:C 端立即不可见;详情页直接访问会返回 `ACTIVITY_NOT_FOUND`(因为 C 端只查 status=1)。

#### POST `/api/admin/activity/delete` — 删除活动

**使用场景**:P 端列表行「删除」。**仅 `status=0`(待发布)可删**,逻辑删除。

```json
// Request
{ "id": 6001 }
// Response
{ "code": 0, "data": true }
```

**约束**:已发布状态删除抛 `ACTIVITY_STATUS_CANNOT_DELETE(56004)` → 前端提示「请先下线再删除」。

#### POST `/api/admin/activity/page` — P 端分页

```json
// Request
{
  "title": null,         // 模糊匹配,可空
  "status": null,        // null=全部 / 0=待发布 / 1=已发布
  "departmentId": null,
  "current": 1, "size": 20
}
// Response: PageResult<ActivityPageResponse>
```

#### POST `/api/admin/activity/detail` — P 端详情

```json
// Request
{ "id": 6001 }
// Response: ActivityDetailResponse(全字段,含 statusText)
```

### 14.5 错误码(56xxx 段)

| 错误码 | 常量名 | 触发场景 | 前端提示 |
|---|---|---|---|
| 56001 | ACTIVITY_NOT_FOUND | 活动不存在/已下线(C 端访问) | 「活动不存在或已下线」 |
| 56002 | ACTIVITY_TIME_INVALID | endTime ≤ startTime | 「结束时间必须晚于开始时间」 |
| 56003 | ACTIVITY_STATUS_CANNOT_EDIT | 已发布状态编辑 | 「请先下线再编辑」 |
| 56004 | ACTIVITY_STATUS_CANNOT_DELETE | 已发布状态删除 | 「请先下线再删除」 |
| 56005 | ACTIVITY_DEPARTMENT_NOT_FOUND | departmentId 不存在 | 「所属社区不存在」 |

### 14.6 联调时序

```
P 端创建并发布活动:
  ├─ 1. POST /create(status=0 待发布)
  ├─ 2. 预览:POST /admin/activity/detail
  ├─ 3. 发布:POST /publish(status 0→1)
  └─ 4. C 端验证:GET /api/activity/card/list?departmentId=100 → 可见

活动结束下线:
  ├─ POST /offline(status 1→0)→ C 端立即不可见
  └─ POST /delete(仅 0 可删)→ 逻辑删除
```

---

## 十五、自助积分 V2.0(`/api/points/receipt/**` + `/api/admin/points/receipt/**`)(2026-07-14)

> C 端小票上传(annexNum → FileHub → Mock OCR → 入库)+ P 端审核(消费金额×比例计积分)。

### 15.1 落地范围

| 端 | 接口 | 路径 | 用途 |
|---|---|---|---|
| C | 提交小票 | `POST /api/points/receipt/submit` | annexNum → OCR → 入库 |
| C | 我的历史 | `POST /api/points/receipt/my/list` | 分页查自己的上传记录 |
| P | 审核列表 | `POST /api/admin/points/receipt/page` | 按 isAbnormal + auditStatus 组合 |
| P | 审核通过 | `POST /api/admin/points/receipt/approve` | CAS 0→1,自动算积分 |
| P | 审核拒绝 | `POST /api/admin/points/receipt/reject` | CAS 0→2 |

### 15.2 核心业务规则

**积分计算公式**(`approve` 时系统自动算,审核员不手填):
```
if (consumeAmount != null && consumeAmount > 0) {
    grantedPoints = consumeAmount × points_receipt_ratio(默认 1),向下取整
} else {
    grantedPoints = points_receipt_fallback(默认 10)
}
```

**防作弊**:
- 每日限额:`points_receipt_daily_limit`(默认 3 次/天),超限抛 `DAILY_LIMIT_EXCEEDED`
- 疑似重复:`imageHash = MD5(imageUrl)` → `dedupKey = accountId:RECEIPT:imageHash`;近 7 天同图标记 `is_duplicate=1`(**不阻塞,仅标记**)

**Mock OCR**:`MockReceiptParseServiceImpl` 返回 `success=false`,所有 `parsed_*` 字段为 null;真实腾讯云 OCR + 大模型留 TODO。审核员在 P 端看到的是图片本身,凭人工判断。

**积分入账**:调 `PointsAccountService.earn(accountId, grantedPoints, SELF_SERVICE, receiptId, null)`,uk 幂等(重试安全)。

**消息触发**:`MessageTriggerService.trigger("POINTS_RECEIPT_APPROVED", ...)` try-catch 兜底;若 message 域无此 templateCode 则 warn 跳过,不阻塞审核。

### 15.3 C 端接口

#### POST `/api/points/receipt/submit` — 提交小票

**使用场景**:C 端「自助积分」页,用户拍照或从相册选择小票图片,先上传到 FileHub 拿 `annexNum`,再调本接口提交。后端跑 Mock OCR(目前返回空)、检查每日限额、查重、入库,返回 `receiptId` 供用户追踪。

```json
// Request
{
  "annexNum": "receipt_20260714_001",   // FileHub 附件批次号
  "receiptSource": "CAMERA"             // CAMERA-拍照 ALBUM-相册;可空默认 CAMERA
}
// Response
{
  "code": 0,
  "data": {
    "receiptId": 5001,
    "receiptImageUrl": "https://filehub.example.com/receipt_5001.jpg",
    "ocrSuccess": false,                // Mock 期间恒 false
    "ocrResult": null                   // Mock 期间恒 null
  }
}
```

**前端交互建议**:
- 拍照/相册选择后,先调 `/api/file/upload` 拿 `annexNum`
- 提交成功后提示「小票已提交,审核通过后积分将自动到账」
- 每日限额超限:`DAILY_LIMIT_EXCEEDED(53062)` → 提示「今日提交次数已达上限(N 次/天),请明日再试」

#### POST `/api/points/receipt/my/list` — 我的上传历史

**使用场景**:C 端「我的积分」页「上传历史」Tab,分页展示用户自己的小票记录。

```json
// Request(POST body 或 query 均可)
{ "current": 1, "size": 10 }
// Response: PageResult<ReceiptMyListResponse>
{
  "code": 0,
  "data": {
    "records": [
      {
        "receiptId": 5001,
        "grantedPoints": 0,             // 待审核时为 0
        "auditStatus": 0,
        "auditStatusText": "待审核",
        "submitTime": "2026-07-14 10:00:00",
        "auditTime": null,
        "receiptImageUrl": "https://...",
        "auditRemark": null,
        "isDuplicate": false
      },
      {
        "receiptId": 5006,
        "grantedPoints": 256,
        "auditStatus": 1,
        "auditStatusText": "审核通过",
        "submitTime": "2026-07-12 14:00:00",
        "auditTime": "2026-07-13 09:00:00",
        "receiptImageUrl": "https://...",
        "auditRemark": "小票清晰,金额无误",
        "isDuplicate": false
      }
    ],
    "total": 5, "current": 1, "size": 10, "pages": 1
  }
}
```

**前端展示建议**:
- 待审核:`auditStatus=0`,灰色标签「待审核」
- 通过:`auditStatus=1`,绿色标签「+N 积分」
- 拒绝:`auditStatus=2`,红色标签「已拒绝」+ 显示 `auditRemark`
- 疑似重复:`isDuplicate=true` 时额外标「疑似重复」小标签(不阻塞,仅提示)

### 15.4 P 端接口

#### POST `/api/admin/points/receipt/page` — 审核列表

**使用场景**:P 端「积分审核」页,支持按「是否异常 + 审核状态」组合过滤。默认展示待审核(`auditStatus=0`)。

```json
// Request
{
  "isAbnormal": null,    // null=全部 / 0=正常 / 1=异常
  "auditStatus": 0,      // null=全部 / 0=待审核 / 1=通过 / 2=拒绝
  "current": 1, "size": 20
}
// Response: PageResult<ReceiptPageResponse>
{
  "code": 0,
  "data": {
    "records": [
      {
        "receiptId": 5003,
        "accountId": 100002,
        "receiptImageUrl": "https://...",
        "parsedShopName": "某高端商户",
        "parsedActivityTime": "2026-07-14 00:00:00",
        "consumeAmount": 18888.00,
        "isAbnormal": true,
        "abnormalReason": "消费金额异常偏高(¥18888),疑似虚假小票",
        "ocrSuccess": true,
        "auditStatus": 0,
        "auditStatusText": "待审核",
        "submitTime": "2026-07-14 10:00:00",
        "auditTime": null,
        "grantedPoints": 0,
        "auditRemark": null,
        "isDuplicate": false
      }
    ],
    "total": 5, "current": 1, "size": 20, "pages": 1
  }
}
```

**前端交互建议**:
- 列表行展示:小票缩略图 + 账号 + 解析店铺名 + 消费金额 + 异常标记 + 状态 + 提交时间
- 点击行展开:大图 + `abnormalReason` + 操作按钮(通过/拒绝)
- 异常列表(`isAbnormal=1`)单独 Tab,审核员优先处理
- 疑似重复(`isDuplicate=1`)加角标,审核员可人工判断是否驳回

#### POST `/api/admin/points/receipt/approve` — 审核通过

**使用场景**:P 端审核员查看小票后确认无误,点「通过」。系统按消费金额×比例自动算积分,**审核员不手填积分**。

```json
// Request
{
  "receiptId": 5001,
  "auditRemark": "小票清晰,金额无误"    // 可空,建议填
}
// Response
{ "code": 0, "data": true }
```

**后端动作(事务)**:
1. CAS 更新 `audit_status 0→1` + 写 `audit_remark/audit_user/audit_time/granted_points`
2. 调 `PointsAccountService.earn(accountId, grantedPoints, SELF_SERVICE, receiptId, null)` 入账(uk 幂等)
3. 调 `MessageTriggerService.trigger("POINTS_RECEIPT_APPROVED", ...)` 通知用户

**积分计算示例**:
| consumeAmount | ratio | grantedPoints |
|---|---|---|
| 128.00 | 1 | 128 |
| 99.50 | 1 | 99(向下取整) |
| null | 1 | 10(fallback) |
| 0 | 1 | 10(fallback) |

**状态不匹配**:已审核过再 approve → `AUDIT_STATUS_MISMATCH(53065)` → 前端提示并刷新列表。

#### POST `/api/admin/points/receipt/reject` — 审核拒绝

**使用场景**:P 端审核员发现小票异常(模糊/非本店/虚假),点「拒绝」并填写原因。

```json
// Request
{
  "receiptId": 5008,
  "auditRemark": "小票模糊,请重新拍摄清晰小票后提交"   // ≤200 字符,建议必填
}
// Response
{ "code": 0, "data": true }
```

**后端动作**:CAS 更新 `audit_status 0→2` + 写 `audit_remark/audit_user/audit_time`;**不触发消息**(本期未实现拒绝通知,留 TODO)。

### 15.5 错误码(5306x 段)

| 错误码 | 常量名 | 触发场景 | 前端提示 |
|---|---|---|---|
| 53061 | RECEIPT_UPLOAD_FAILED | annexNum 无附件/为空 | 「小票上传失败,请重试」 |
| 53062 | RECEIPT_DAILY_LIMIT_EXCEEDED | 当日提交超 `points_receipt_daily_limit` | 「今日提交次数已达上限,请明日再试」 |
| 53063 | RECEIPT_DUPLICATE | 疑似重复(保留码,本期不抛,仅标记) | (不触发) |
| 53064 | RECEIPT_NOT_FOUND | 小票不存在 | 「小票记录不存在」 |
| 53065 | RECEIPT_AUDIT_STATUS_MISMATCH | CAS 失败(已审核过) | 「该小票已被审核,请刷新列表」 |

### 15.6 system_config key

| key | 默认值 | 说明 |
|---|---|---|
| `points_receipt_ratio` | 1 | 积分/元比例(consumeAmount × ratio) |
| `points_receipt_fallback` | 10 | 消费金额缺失时兜底积分 |
| `points_receipt_daily_limit` | 3 | 每日提交上限 |
| `points_receipt_abnormal_auto_reject` | 1 | 智能解析异常时是否建议拒绝(0-否 1-是) |

### 15.7 联调时序

```
C 端提交流程:
  ├─ 1. 拍照/选图 → /api/file/upload → 拿 annexNum
  ├─ 2. POST /api/points/receipt/submit → 拿 receiptId(状态=待审核)
  └─ 3. 轮询或刷新 /my/list 查看审核结果

P 端审核流程:
  ├─ 1. POST /admin/points/receipt/page(auditStatus=0)→ 待审核列表
  ├─ 2. 查看小票大图 + 解析字段(若有)
  ├─ 3a. 通过:POST /approve(auditRemark)→ 积分入账 + 消息通知
  └─ 3b. 拒绝:POST /reject(auditRemark)→ 状态变拒绝
```

---

## 十六、P 端工作台(`/api/admin/dashboard/**`)(V2.0 / 2026-07-14)

> P 端首页,聚合 6 张表 count + 列表;异常订单表未建,本期返回 0/空 + TODO。

### 16.1 落地范围(3 接口)

| 接口 | 路径 | 用途 |
|---|---|---|
| 数据概览 | `POST /api/admin/dashboard/overview` | 4 卡片(订单数/营业额/待发货/待审核) |
| 待处理事项 | `POST /api/admin/dashboard/pending-items` | 7 类待办,每种 LIMIT 3 |
| 快捷入口 | `POST /api/admin/dashboard/quick-entries` | 8 个入口(enabled 全 true) |

### 16.2 接口契约

#### POST `/api/admin/dashboard/overview` — 数据概览

**使用场景**:P 端登录后首屏顶部 4 卡片展示:今日订单数(含昨日环比)/今日营业额(含昨日环比)/待发货数/待审核数(入驻+积分+退款合计)。

```json
// Request
{ "dateType": "today" }   // today | yesterday | last7days(预留 P3,本期仅 today 实时算)
// Response
{
  "code": 0,
  "data": {
    "orderCount": {
      "today": 15,
      "yesterday": 12,
      "diff": 3,                 // today - yesterday
      "diffPercent": "25.0%"     // 环比百分比,正数↑/负数↓
    },
    "revenueAmount": {
      "today": 2560.00,
      "yesterday": 1980.00,
      "diff": 580.00,
      "diffPercent": "29.3%"
    },
    "pendingShipment": 3,        // order_status=1 count
    "pendingAudit": {
      "settle": 2,               // shop_settle.settle_status=0
      "refund": 2,               // aftersale_info.aftersale_status=0
      "points": 5,               // points_receipt.audit_status=0
      "total": 9
    },
    "exceptionCount": 0          // business_exception_order 表未建,固定 0 + TODO
  }
}
```

**前端展示建议**:
- 卡片1(今日订单数):大数字 `15`,下方小字 `↑3 25.0% 较昨日`;正数绿色↑,负数红色↓,零灰色"—"
- 卡片2(今日营业额):`¥2560.00`,同上环比
- 卡片3(待发货):`3`,红色数字(需立即处理)
- 卡片4(待审核):`9`,点击可跳审核页;tooltip 显示明细「入驻 2 / 退款 2 / 积分 5」
- 点击卡片1/2/3 跳订单管理;卡片4 跳退款管理

**统计口径**:
- 今日订单数:`order_status IN (1,2,3)`(已支付待发货/待收货/已完成,不含待支付 0 和已取消 4)+ `create_time >= 今日0点`
- 今日营业额:`SUM(pay_amount) WHERE order_status IN (1,2,3) AND pay_time >= 今日0点`
- 待发货:`order_status = 1`
- 待审核数:`settle_status=0` + `aftersale_status=0` + `audit_status=0` 合计

#### POST `/api/admin/dashboard/pending-items` — 待处理事项

**使用场景**:P 端首页中部列表区,7 类待办各显示最新 3 条;支持 `itemTypes` 过滤只看某几类(如政府侧人员只看审核类)。

```json
// Request
{
  "itemTypes": ["shipment", "pointsAudit", "complaint"],   // 可空=全部 7 类
  "limit": 3                                                // 每类最多条数,默认 3
}
// Response
{
  "code": 0,
  "data": {
    "shipment": {
      "total": 3,
      "items": [
        {
          "id": 5001,
          "title": "MO20260714001",           // 订单号
          "subtitle": "账号:100001",          // 买家
          "amount": 128.00,                    // 实付金额
          "time": "2026-07-14 10:32:00"       // 支付时间
        }
      ]
    },
    "refundAudit": {
      "total": 2,
      "items": [
        {
          "id": 7001, "title": "AS20260714001",
          "subtitle": "MO20260713005",        // 关联订单号
          "amount": 49.00,                    // 退款金额
          "time": "2026-07-14 09:15:00"
        }
      ]
    },
    "pointsAudit": {
      "total": 5,
      "items": [
        {
          "id": 5001, "title": "账号:100001",
          "subtitle": "一刻钟面馆",            // parsed_shop_name(Mock 期间为 null)
          "amount": 128.00,                    // consume_amount
          "time": "2026-07-14 10:00:00"
        }
      ]
    },
    "settleAudit": {
      "total": 2,
      "items": [
        {
          "id": 8001, "title": "新申请店铺名",
          "subtitle": "张三 13800000001",      // contactPerson + contactPhone
          "amount": null,
          "time": "2026-07-14 08:00:00"
        }
      ]
    },
    "complaint": {
      "total": 1,
      "items": [
        {
          "id": 9001, "title": "服务态度差...",  // content 截断 40 字
          "subtitle": "店铺:1001",
          "amount": null,
          "time": "2026-07-14 11:00:00"
        }
      ]
    },
    "activity": {
      "total": 3,
      "items": [
        {
          "id": 6001, "title": "周末社区广场舞活动",
          "subtitle": "朝阳社区",                // department_name
          "amount": null,
          "time": "2026-07-13 10:00:00"
        }
      ]
    },
    "exception": {
      "total": 0,
      "items": []                              // business_exception_order 表未建,固定空 + TODO
    }
  }
}
```

**前端展示建议**:
- 每类一个卡片,标题 `🔴 待发货 3 条 [查看全部 →]`,下方 3 行 item
- 行内展示:`title`(主标题)+ `subtitle`(副标题)+ `amount`(如有)+ `time`
- 点击行跳对应详情页;点击「查看全部」跳列表页(带筛选)
- `total=0` 的类型隐藏整个卡片(不展示空状态)
- 7 类全部 0 时整个待办区隐藏,直接显示快捷操作

**7 类待办对照**:

| itemType | 数据来源 | 查询条件 | 跳转目标 |
|---|---|---|---|
| shipment | mall_order | order_status=1 | 订单管理(筛选待发货) |
| refundAudit | aftersale_info | aftersale_status=0 | 退款管理 |
| pointsAudit | points_receipt | audit_status=0 | 积分审核 |
| settleAudit | shop_settle | settle_status=0 | 入驻审核 |
| complaint | complaint_info | complaint_status=0 | 投诉处置 |
| activity | activity_info | status=0 | 活动管理(待发布) |
| exception | exception_order(未建) | handle_status=0 | 异常订单(暂无) |

#### POST `/api/admin/dashboard/quick-entries` — 快捷入口

**使用场景**:P 端首页底部 8 宫格快捷入口矩阵。本期 `enabled` 全部 true(角色过滤留 TODO,需对接 UDP IAM)。

```json
// Request(无 body)
// Response
{
  "code": 0,
  "data": [
    { "entryCode": "PRODUCT_MANAGE",   "entryName": "商品管理", "routePath": "/mall/product/list",       "icon": "package",      "enabled": true },
    { "entryCode": "ORDER_MANAGE",     "entryName": "订单管理", "routePath": "/mall/order/list",         "icon": "document",     "enabled": true },
    { "entryCode": "REFUND_MANAGE",    "entryName": "退款管理", "routePath": "/finance/refund/list",     "icon": "money",        "enabled": true },
    { "entryCode": "EXCEPTION_ORDER",  "entryName": "异常订单", "routePath": "/finance/exception/list",  "icon": "alert",        "enabled": true },
    { "entryCode": "SHOP_MANAGE",      "entryName": "商户管理", "routePath": "/shop/manage/list",        "icon": "store",        "enabled": true },
    { "entryCode": "SYSTEM_CONFIG",    "entryName": "系统配置", "routePath": "/system/config/list",      "icon": "setting",      "enabled": true },
    { "entryCode": "ACTIVITY_MANAGE",  "entryName": "活动管理", "routePath": "/system/activity/list",    "icon": "celebration",  "enabled": true },
    { "entryCode": "POINTS_AUDIT",     "entryName": "积分审核", "routePath": "/system/points/audit",     "icon": "star",         "enabled": true }
  ]
}
```

**前端展示建议**:
- 8 宫格布局,每格 icon + 名称
- `enabled=false` 灰显(CSS `opacity + cursor:not-allowed`),点击提示「您暂无此权限,请联系管理员申请」
- `enabled=true` 点击跳 `routePath`

### 16.3 错误码(57xx 段)

| 错误码 | 常量名 | 触发场景 | 前端提示 |
|---|---|---|---|
| 57001 | DASHBOARD_DATE_TYPE_INVALID | dateType 非 today/yesterday/last7days | 「日期类型无效」 |
| 57002 | DASHBOARD_ITEM_TYPE_INVALID | itemType 不在 7 类枚举内 | 「待办类型无效」 |

### 16.4 已知限制(TODO)

| # | 限制 | 影响 | 后续计划 |
|---|---|---|---|
| 1 | `business_exception_order` 表未建 | 异常订单数固定 0,exception 待办固定空 | 产品要求时新建表并接入 |
| 2 | 角色过滤未实现 | 所有 P 端用户看到相同的待办和入口 | 对接 UDP IAM(udp_sys_role + udp_sys_permission)后按 `HeaderContext.getRoleIdOrNull()` 过滤 |
| 3 | 不缓存 | 每次请求都查 6 张表 | 数据量小时无影响;百万级订单时考虑 Redis 5min 缓存 |
| 4 | 营业额 SUM 走 selectList + Java 求和 | 数据量大时性能下降 | 数据量大时改用 MyBatis-Plus 自定义 SQL(需评审是否违反 UDP 规范) |

### 16.5 角色矩阵(设计参考,本期未实现)

> 后续对接 UDP IAM 后按此矩阵过滤;当前所有 P 端用户看到全部待办。

| 数据卡片/事项 | 运营公司人员 | 政府侧人员 |
|---|:---:|:---:|
| 今日订单数/营业额 | ✅ | ✅ |
| 待发货数 | ✅ | ❌ |
| 待审核入驻 | ❌ | ✅ |
| 待审核积分 | ❌ | ✅ |
| 待审核退款 | ✅ | ✅ |
| 待处理投诉 | ❌ | ✅ |
| 待发布活动 | ✅ | ❌ |
| 异常订单数 | ✅ | ✅ |

### 16.6 联调时序

```
P 端登录后进入工作台:
  │
  ├─ 首屏并行请求(3 个接口并发):
  │   ├─ POST /overview → 渲染 4 卡片
  │   ├─ POST /pending-items → 渲染待办列表区
  │   └─ POST /quick-entries → 渲染快捷入口区
  │
  ├─ 页面右上角「刷新」按钮 → 重新调 3 个接口
  │
  └─ 前端 5 分钟定时刷新(可选,设计文档 ADR-502 推荐)
      └─ setInterval(() => refresh(), 5 * 60 * 1000)
```

---

## 十七、网关鉴权白名单接口梳理(V1.5 / 2026-07-14)

> 本章梳理 `qyzl-bp-gateway` 中 `GatewayAuthFilter` 的鉴权白名单配置(`auth.exclude-mappings`),列出**强制免鉴权**(无 token 调用)与 **C 端公开浏览**(免登可看)两类接口,供 Nacos `udp-yg-gateway.yaml` 配置参考。
>
> 配置机制:`GatewayAuthFilter` 用 `AntPathMatcher` 匹配请求 URL 与 `excludeMappings` 列表,命中则跳过 `StpUtil.checkLogin()` 直接放行;未命中且无 `satoken` Header → 返回 401。

### 17.1 强制免鉴权(无 token 调用,必须放行)

这些接口设计上就不带 Sa-Token,必须加入白名单:

| # | 路径模式 | 接口 | 说明 |
|---|---|---|---|
| 1 | `/api/wxauth/login` | 微信登录 | 登录前无 token,换取 token |
| 2 | `/api/wxauth/refresh` | token 刷新 | 老 token 过期/续期 |
| 3 | `/api/mall/pay/callback/**` | 微信支付异步回调 | 微信服务器调用,无 token — `MallPayCallbackController` 显式注释要求放行 |
| 4 | `/api/mall/refund/callback/**` | 退款异步回调 | 同上(若实现) |
| 5 | `/api/file/callback/**` | FileHub 上传回调 | 若 UDP 底座走异步通知 |

### 17.2 C 端公开浏览(免登可看,登录后个性化)

C 端公开浏览类接口,免登可看公开数据,登录后可看个性化字段(收藏状态等)。**业务侧已全部兼容游客访问**(Service 层用 `getAccountIdOrNull` 或不依赖 accountId)。

| # | 路径 | 场景 | 游客行为 | 登录用户行为 |
|---|---|---|---|---|
| 6 | `/api/location/reverse/geo` | 逆地址解析(经纬度→地址) | 正常返回 | 同游客 |
| 7 | `/api/location/nearby/shop/page` | 范围搜索(地图首页核心) | 返回店铺列表,`isFavorited=false` | 批量回填真实收藏状态 |
| 8 | `/api/location/search/shop/page` | 关键词搜索 | 返回店铺列表,`isFavorited=false` | 批量回填真实收藏状态 |
| 9 | `/api/location/walking/distance` | 单店铺步行距离(导航按钮) | 正常返回 | 同游客 |
| 10 | `/api/activity/card/list` | C 端首页已发布活动卡片 | 返回已发布活动 | 同游客 |
| 11 | `/api/activity/detail` | 活动详情页 | 返回已发布活动详情 | 同游客 |
| 12 | `/api/shop/category/list`, `/api/shop/category/tree` | 店铺分类列表/树(C 端选择器) | 返回全分类 | 同游客 |
| 13 | `/api/shop/detail` | 店铺详情(C 端核心浏览) | 返回店铺全字段 | 同游客(当前未回填收藏,留 TODO) |
| 14 | `/api/shop/product/list` | 店铺商品列表 | 返回上架商品 | 同游客 |
| 15 | `/api/shop/review/list` | 店铺评价列表 | 返回公开评价 | 同游客 |
| 16 | `/api/shop/tag/listByShop` | 店铺标签(筛选条) | 返回标签 | 同游客 |
| 17 | `/api/shop/tag/templates` | 标签模板 | 返回模板 | 同游客 |
| 18 | `/api/mall/product/page` | 商城商品分页(分类/关键词/排序) | 返回上架商品 | 同游客 |
| 19 | `/api/mall/product/search` | 商城关键词搜索 | 返回上架商品 | 同游客 |
| 20 | `/api/mall/product/detail` | 商城商品详情 | 返回商品详情 | 同游客 |
| 21 | `/api/mall/product/recommend` | 商城推荐(view_count TOP6) | 返回推荐商品 | 同游客 |
| 22 | `/api/mall/category/list` | 商城分类(按 parentId 查下一级) | 返回分类 | 同游客 |
| 23 | `/api/mall/category/tree` | 商城完整分类树 | 返回分类树 | 同游客 |

### 17.3 不放行(强制登录 — 个性化/写操作)

以下接口必须登录后才可访问,**不要加入白名单**:

| 域 | 路径前缀 | 理由 |
|---|---|---|
| wxauth | `/api/wxauth/bindPhone`, `/api/wxauth/logout` | 用户私有操作 |
| points | `/api/points/receipt/**`, `/api/points/account/**`, `/api/points/log/**` | 积分账户/上传/流水私有 |
| mall | `/api/mall/cart/**`, `/api/mall/order/**`, `/api/mall/address/**`, `/api/mall/aftersale/**`, `/api/mall/coupon/**` | 购物车/订单/地址/售后/券私有 |
| shop | `/api/shop/favorite/**`, `/api/shop/settle/**`, `/api/shop/manage/update`, `/api/shop/b/dashboard`, `/api/shop/share/report` | 收藏/入驻/编辑/Dashboard/分享上报私有 |
| shop | `/api/shop/product/create`, `/api/shop/product/update`, `/api/shop/product/status/update`, `/api/shop/product/delete` | B 端商品管理需身份 |
| shop | `/api/shop/review/create`, `/api/shop/review/my/list`, `/api/shop/review/withdraw`, `/api/shop/review/b/**`, `/api/shop/review/p/**` | 评价写操作/我的评价/B 端/P 端管理需身份 |
| shop | `/api/shop/tag/batchBind` | B 端标签绑定需身份 |
| complaint | `/api/complaint/**` | 投诉提交需身份 |
| message | `/api/message/**` | 消息中心私有 |
| P 端 | `/api/admin/**` | 全部 P 端接口强制鉴权 |

### 17.4 Nacos 配置片段(粘贴到 `udp-yg-gateway.yaml`)

```yaml
spring:
  cloud:
    gateway:
      authentication:
        exclude-mappings:
          # ===== A. 强制免鉴权(无 token 调用) =====
          - /api/wxauth/login
          - /api/wxauth/refresh
          - /api/mall/pay/callback/**
          - /api/mall/refund/callback/**
          - /api/file/callback/**
          # ===== B. C 端公开浏览(免登可看,登录后个性化) =====
          # 位置地图
          - /api/location/reverse/geo
          - /api/location/nearby/shop/page
          - /api/location/search/shop/page
          - /api/location/walking/distance
          # 社区活动
          - /api/activity/card/list
          - /api/activity/detail
          # 店铺分类
          - /api/shop/category/list
          - /api/shop/category/tree
          # 店铺详情(C 端核心浏览,Service 已支持游客)
          - /api/shop/detail
          # 店铺商品/评价/标签(只读)
          - /api/shop/product/list
          - /api/shop/review/list
          - /api/shop/tag/listByShop
          - /api/shop/tag/templates
          # 商城商品
          - /api/mall/product/page
          - /api/mall/product/search
          - /api/mall/product/detail
          - /api/mall/product/recommend
          # 商城分类
          - /api/mall/category/list
          - /api/mall/category/tree
```

### 17.5 业务侧游客兼容性说明(代码审查结论)

经全量代码审查,9 个 C 端读接口的 Controller + Service 层均已兼容游客访问,**无需任何代码改造**:

| Controller | 放行路径 | Controller 是否调 accountId | Service 是否调 accountId | 状态 |
|---|---|---|---|---|
| LocationController | `/api/location/**` | 否 | ✅ `MapSearchServiceImpl.enrichFavoriteStatus` 已用 `getAccountIdOrNull` | 已兼容 |
| ActivityController | `/api/activity/card/list`, `/api/activity/detail` | 否 | 否 | 已兼容 |
| ShopCategoryController | `/api/shop/category/list`, `/api/shop/category/tree` | 否 | 否 | 已兼容 |
| ShopManageController | `/api/shop/detail` | ✅ 已用 `getAccountIdOrNull` 传入 Service | Service 接收可空参数;`isFavorite` 游客恒 false,登录用户回填真实状态 | 已兼容 |
| ShopProductController | `/api/shop/product/list` | 否(仅 list 放行) | 否;`status` 默认 1,C 端免传 | 已兼容 |
| ShopReviewController | `/api/shop/review/list` | 否(仅 list 放行) | 否 | 已兼容 |
| ShopTagController | `/api/shop/tag/listByShop`, `/api/shop/tag/templates` | 否 | 否 | 已兼容 |
| MallProductController | `/api/mall/product/page`, `/search`, `/detail`, `/recommend` | 否 | 否 | 已兼容 |
| MallCategoryController | `/api/mall/category/list`, `/api/mall/category/tree` | 否 | 否 | 已兼容 |

**关键代码示例**(`MapSearchServiceImpl.enrichFavoriteStatus`,游客兼容范本):

```java
private void enrichFavoriteStatus(List<ShopMapResponse> list) {
    Long accountId = HeaderContext.getAccountIdOrNull();
    if (accountId == null || list.isEmpty()) {
        list.forEach(r -> r.setIsFavorited(false));
        return;
    }
    // 登录用户:批量 IN 查询收藏表回填真实状态
    ...
}
```

**关键代码示例**(`ShopManageController.detail`,Controller 层游客兼容):

```java
@GetMapping("/detail")
public Result<ShopDetailResponse> detail(Long shopId) {
    Long accountId = HeaderContext.getAccountIdOrNull();
    return Result.success(shopInfoService.getDetail(shopId, accountId));
}
```

### 17.6 前端联调指南

#### 17.6.1 不带 token 调用放行接口

```bash
# 游客访问 — 不带 satoken Header
curl -X POST 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/mall/product/page' \
  -H 'Content-Type: application/json' \
  -d '{"current":1,"size":10}'
# 期望:200 + 商品列表(不含个性化字段)

curl -X POST 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/mall/order/list' \
  -H 'Content-Type: application/json' \
  -d '{"current":1,"size":10}'
# 期望:401(未放行,正确)

curl -X POST 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/admin/dashboard/overview' \
  -H 'Content-Type: application/json' \
  -d '{"dateType":"today"}'
# 期望:401(P 端未放行,正确)
```

#### 17.6.2 带 token 调用放行接口(登录用户个性化)

```bash
curl -X POST 'https://10.3.241.8:18093/micro-service/yg-ykzshq/api/location/nearby/shop/page' \
  -H 'Content-Type: application/json' \
  -H 'satoken: <登录后获取的 token>' \
  -d '{"longitude":116.404,"latitude":39.915,"radius":1000,"current":1,"size":20}'
# 期望:200 + 店铺列表,且 isFavorited 字段反映真实收藏状态
```

#### 17.6.3 前端登录态判断逻辑

```javascript
// 前端判断当前是否登录(基于本地是否有 token)
const isLoggedIn = () => !!uni.getStorageSync('satoken');

// 调用放行接口时,按登录态差异化展示
async function loadShopDetail(shopId) {
  const token = uni.getStorageSync('satoken');
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.satoken = token;  // 登录用户带 token,获取个性化字段

  const res = await uni.request({
    url: `${BASE_URL}/yg-ykzshq/api/shop/detail?shopId=${shopId}`,
    method: 'GET',
    header: headers
  });

  // 游客:返回公开字段;登录用户:同公开字段(本期未回填收藏,留 TODO)
  return res.data.data;
}

// 调用需鉴权接口时,未登录应跳转登录页
async function addToCart(productId) {
  const token = uni.getStorageSync('satoken');
  if (!token) {
    uni.navigateTo({ url: '/pages/login/index' });
    return;
  }
  // ... 带 token 调用 /api/mall/cart/add
}
```

### 17.7 场景化触发登录流程

> 参考 C 端用户使用路径,梳理"游客浏览 → 触发登录 → 完成操作"的场景化登录流。

| 场景 | 触发动作 | 前端处理 |
|---|---|---|
| 首页浏览 | 进入小程序 | 直接调 `/api/activity/card/list`、`/api/mall/product/recommend`,免登可见 |
| 地图选店 | 打开地图页 | 直接调 `/api/location/nearby/shop/page`,游客 `isFavorited=false` |
| 店铺详情 | 点击店铺 | 调 `/api/shop/detail`、`/api/shop/product/list`、`/api/shop/review/list`,免登可见 |
| 商城详情 | 点击商品 | 调 `/api/mall/product/detail`,免登可见 |
| **触发登录** | 点击「收藏」「加购」「购买」「提交投诉」「上传小票」「领券」 | 弹出登录授权弹窗 → 用户同意 → 调 `/api/wxauth/login` 拿 token → 重试原操作 |
| 收藏店铺 | 点击收藏 | 未登录→弹窗;已登录→调 `/api/shop/favorite/add` |
| 加入购物车 | 点击加购 | 未登录→弹窗;已登录→调 `/api/mall/cart/add` |
| 提交订单 | 点击购买 | 未登录→弹窗;已登录→调 `/api/mall/order/create` |
| 上传小票 | 点击自助积分 | 未登录→弹窗;已登录→调 `/api/points/receipt/submit` |
| 提交投诉 | 点击提交 | 未登录→弹窗;已登录→调 `/api/complaint/submit` |
| 领取优惠券 | 点击领券 | 未登录→弹窗;已登录→调 `/api/mall/coupon/receive` |

### 17.8 风险提示与未来增强

| # | 风险/TODO | 处理 |
|---|---|---|
| R1 | 放行接口若后续在 Service 层新增 `getAccountId()` 调用,游客访问会 500 | 上线前 grep `getAccountId()` 调用,确认放行路径下未引入 |
| R2 | `/api/shop/detail` 游客可见所有启用店铺 | Service 层 `eq(status, 1)` 过滤禁用店铺(已实现) |
| R3 | `/api/activity/detail` 游客可见待发布活动 | Service 层 `eq(status, 1)` 强制过滤已发布(已实现) |
| R4 | `/api/location/**` 返回含联系方式等公开信息,游客可爬取 | 评估字段级别是否需登录后返回;本期按设计文档公开 |
| R5 | 支付回调 `/api/mall/pay/callback/**` 必须额外做签名校验 | `MallPayCallbackController` 已用微信支付 SDK 验签,不依赖 Sa-Token |
| ✅ 已落地 | `ShopInfoServiceImpl.getDetail` 返回 `isFavorite` | 2026-07-17 已落地;登录用户走 `shopFavoriteMapper.selectCount`,游客恒 false |
| TODO-2 | `MallProductServiceImpl.detail` 返回 `isFavorited` | Controller 加 `Long accountId = HeaderContext.getAccountIdOrNull()` 传入 Service |
| TODO-3 | `ShopProductServiceImpl.listByShop` 批量回填 `isFavorited` | 同 TODO-2,参考 `MapSearchServiceImpl.enrichFavoriteStatus` 模式 |
| TODO-4 | `ShopReviewServiceImpl.listByShop` 标记"我的评价" | 同 TODO-2 |

### 17.9 验证清单

- [ ] Nacos `udp-yg-gateway.yaml` 加入第 17.4 节配置 → 推送 → 重启 gateway
- [ ] 不带 token 调用 `/api/shop/detail?shopId=20001` → 200
- [ ] 不带 token 调用 `/api/mall/order/list` → 401
- [ ] 不带 token 调用 `/api/admin/dashboard/overview` → 401
- [ ] 带 token 调用 `/api/location/nearby/shop/page` → 200,`isFavorited` 反映真实状态
- [ ] 带 token 调用 `/api/shop/favorite/add` → 200
- [ ] 不带 token 调用 `/api/shop/favorite/add` → 401

---

## 十八、V1.4 设计增量补齐(2026-07-20)

> 对照 `详细设计/` 2026-07-13~07-20 集中扩写引入的 P 端商城 6 子模块、异常订单 API 路径对齐、优惠券 V2.0 6 态状态机等增量,共新增/扩接口 53 个、新增表 3 张、新增字段 11 个、新增枚举 4 个、新增定时任务 2 个。所有新模块按 UDP 规范实现:`BaseMapper` + `LambdaQueryWrapper` / `LambdaUpdateWrapper`(无 XML)、`UdpRuntimeException(ErrorCode, msg)`(无自定义异常子类)、`UdpLogger`(中文模块名 + `key=value`)、新实体均继承 `BaseDO`。

### 18.0 路由清单与文件总览

#### 18.0.1 P 端 mall/aftersale V1.4 新增/扩展路由(本期)

| 路由 | 方法 | 模块 | 状态 | 说明 |
|---|---|---|---|---|
| `/api/admin/mall/product/online` | POST | 商品 | **新增** | 上架(CAS 0→1) |
| `/api/admin/mall/product/offline` | POST | 商品 | **新增** | 下架(CAS 1→0) |
| `/api/admin/mall/product/stock` | POST | 商品 | **新增** | 库存调整(CAS + 日志) |
| `/api/admin/mall/product/stock/logs` | POST | 商品 | **新增** | 库存日志查询 |
| `/api/admin/mall/product/detail` | POST | 商品 | **新增** | P 端详情 |
| `/api/admin/mall/product/page` | POST | 商品 | **新增** | P 端分页 |
| `/api/admin/mall/coupon/detail` | POST | 优惠券 | **新增** | 含 stats + operations |
| `/api/admin/mall/coupon/publish` | POST | 优惠券 | **新增** | DRAFT→SCHEDULED/ACTIVE |
| `/api/admin/mall/coupon/pause` | POST | 优惠券 | **新增** | ACTIVE→PAUSED |
| `/api/admin/mall/coupon/resume` | POST | 优惠券 | **新增** | PAUSED→ACTIVE |
| `/api/admin/mall/coupon/void` | POST | 优惠券 | **新增** | ACTIVE→VOIDED(不可逆) |
| `/api/admin/mall/coupon/stock` | POST | 优惠券 | **新增** | 仅 ACTIVE 追加库存 |
| `/api/admin/mall/coupon/delete` | POST | 优惠券 | **新增** | 仅 DRAFT/OFFLINE + 无领取 |
| `/api/admin/mall/coupon/page` | POST | 优惠券 | **扩展** | 支持 keyword/type/status/receiveType 多维筛选 |
| `/api/admin/mall/coupon/offline` | POST | 优惠券 | **变更** | 语义改为 DRAFT/SCHEDULED/ACTIVE→OFFLINE |
| `/api/admin/mall/order/detail` | POST | 订单 | **新增** | P 端详情 |
| `/api/admin/mall/order/batch/ship` | POST | 订单 | **新增** | 批量发货(REQUIRES_NEW) |
| `/api/admin/mall/order/smart/ship` | POST | 订单 | **新增** | 智能发货(ADR-418 A) |
| `/api/admin/mall/order/close` | POST | 订单 | **新增** | 运营关闭订单 |
| `/api/admin/mall/order/remark` | POST | 订单 | **新增** | 更新内部备注 |
| `/api/admin/mall/order/logs` | POST | 订单 | **新增** | 操作日志时间线 |
| `/api/admin/mall/aftersale/detail` | POST | 售后 | **新增** | P 端详情 |
| `/api/admin/mall/aftersale/batch/audit` | POST | 售后 | **新增** | 批量审核(CAS) |
| `/api/admin/mall/aftersale/page` | POST | 售后 | **扩展** | 新增 `isRefunded` 筛选 |
| `/api/admin/aftersale/exception/page` | POST | 异常订单 | **新增** | 分页 |
| `/api/admin/aftersale/exception/detail` | POST | 异常订单 | **新增** | 详情 |
| `/api/admin/aftersale/exception/ignore` | POST | 异常订单 | **新增** | 批量忽略 |
| `/api/admin/aftersale/exception/restore` | POST | 异常订单 | **新增** | 恢复为待处理 |
| `/api/admin/aftersale/exception/reopen` | POST | 异常订单 | **新增** | 重开 |
| `/api/admin/aftersale/exception/refund` | POST | 异常订单 | **新增** | 发起退款 |
| `/api/admin/aftersale/exception/retry-refund` | POST | 异常订单 | **新增** | 重试退款 |
| `/api/admin/aftersale/exception/assign` | POST | 异常订单 | **新增** | 指派处理人 |
| `/api/admin/aftersale/exception/advance` | POST | 异常订单 | **新增** | 推进状态 |
| `/api/admin/aftersale/exception/stats` | POST | 异常订单 | **新增** | 各状态统计 |
| `/api/admin/aftersale/exception/export` | POST | 异常订单 | **新增** | 导出 |
| `/api/admin/aftersale/exception/count` | POST | 异常订单 | **新增** | 待处理总数(dashboard 用) |

> 旧 `/api/admin/mall/product/status`、`/api/admin/mall/coupon/list` 保留作兼容,新接入建议优先用上面新接口。

#### 18.0.2 新建文件清单

| 类型 | 路径 | 说明 |
|---|---|---|
| 表 DDL | `db/mall_stock_log_ddl.sql` | 商品库存变动日志(ADR-402) |
| 表 DDL | `db/mall_order_log_ddl.sql` | 订单操作日志(ADR-412) |
| 字段 DDL | `db/mall_order_alter_v1_2.sql` | order.remark_internal + is_refunded;order_item.is_gift + gift_freight |
| 表 DDL | `db/aftersale_exception_order_ddl.sql` | 异常订单(ADR-404) |
| 迁移 SQL | `db/mall_coupon_v2_migration.sql` | 优惠券 4 态→6 态状态码迁移 + 新增 7 字段 |
| 定时任务 | `mall/job/CouponScheduleActivateJob.java` | `0 */5 * * * ?` SCHEDULED→ACTIVE |
| 定时任务 | `mall/job/CouponExpireProcessJob.java` | `0 0 2 * * ?` 过期券清理 + user_coupon 状态收尾 |
| Java 包 | `aftersale/`(顶级,与 mall 同级) | 异常订单 entity/mapper/service/controller/dto/enums |

---

### 18.1 P 端商品管理 V1.0(ADR-401/402/409/410)

#### 18.1.1 状态机与规则

- 商品状态 `productStatus`:0=下架 / 1=上线;C 端仅展示 status=1 商品
- **上下架 CAS**:`/online` 条件 `WHERE product_status = 0`(防并发),`/offline` 条件 `WHERE product_status = 1`
- **库存 CAS**:`/stock` 调整用 `UPDATE ... SET stock = #{newStock} WHERE id = #{productId} AND stock = #{oldStock}`,失败抛 `52161 MALL_PRODUCT_STOCK_CAS_FAILED`
- **上线后核心字段不可编辑**(ADR-409):`/update` 在 status=1 时仅允许改 `productDetail` / `originalPrice` / `annexNum`;改 `sellPrice` / `categoryId` / `productNo` 抛 `52162 MALL_PRODUCT_FROZEN_FIELDS`
- **编号自动生成**(ADR-410):`productNo` 留空时自动生成 `P + yyyyMMdd + 6 位 Redis incr 序列`
- **库存日志**(ADR-402):`CREATE` / `ORDER_DEDUCT` / `ORDER_RELEASE` / `MANUAL_ADJUST` / `REFUND_RETURN` 五种 change_type,每次库存变动都写日志

#### 18.1.2 `POST /api/admin/mall/product/online?productId=<id>`

CAS 上架(0→1),幂等。已在 status=1 时返回 success。

响应:`Result<Void>`

#### 18.1.3 `POST /api/admin/mall/product/offline?productId=<id>`

CAS 下架(1→0),幂等。已在 status=0 时返回 success。**C 端立即不可见,不影响已下单订单**。

响应:`Result<Void>`

#### 18.1.4 `POST /api/admin/mall/product/stock` — 库存调整(写日志)

请求体:`MallProductStockAdjustRequest`
```json
{
  "productId": 1,
  "newStock": 200,
  "remark": "供应商补货 100 件"
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `productId` | 是 | 商品 ID |
| `newStock` | 是 | 目标库存(绝对值,≥0) |
| `remark` | 否 | 调整原因(≤200 字符,推荐必填便于审计) |

**CAS 流程**:
1. 查当前 stock(作为 oldStock)
2. `UPDATE business_mall_product SET stock = #{newStock} WHERE id = #{productId} AND stock = #{oldStock} AND del_flag = 0`
3. 更新 0 行 → 抛 `52161`(并发改库存)
4. 写 `business_mall_stock_log`:change_type=`MANUAL_ADJUST`、before=oldStock、after=newStock、quantity=newStock-oldStock、operator=HeaderContext.accountId、operator_type=ADMIN、remark=请求体 remark

响应:`Result<Void>`

#### 18.1.5 `POST /api/admin/mall/product/stock/logs?productId=<id>`

查指定商品的库存变动日志(按时间倒序,默认返回最近 100 条)。

响应:`Result<List<MallProductStockLogResponse>>`
```json
{
  "code": 0,
  "data": [{
    "id": 1001,
    "productId": 1,
    "changeType": "MANUAL_ADJUST",
    "beforeStock": 100,
    "afterStock": 200,
    "quantity": 100,
    "orderId": null,
    "operatorId": 1,
    "operatorType": "ADMIN",
    "remark": "供应商补货 100 件",
    "createTime": "2026-07-20 10:00:00"
  }]
}
```

> `changeType` 枚举:`CREATE`(新建商品初始化) / `ORDER_DEDUCT`(下单扣) / `ORDER_RELEASE`(取消还) / `MANUAL_ADJUST`(P 端手动调) / `REFUND_RETURN`(退款还)

#### 18.1.6 `POST /api/admin/mall/product/detail?productId=<id>`

P 端详情,返回全字段(含 status=0 下架商品)。

响应:`Result<MallProductAdminDetailResponse>`(字段同 C 端 detail,额外含 `stockLocked` 可售库存明细 + `viewCount` 浏览量)

#### 18.1.7 `POST /api/admin/mall/product/page` — P 端分页

请求体:`MallProductAdminPageRequest`
```json
{
  "productName": "可乐",
  "categoryId": 100,
  "productStatus": 1,
  "productNo": "P20260720",
  "current": 1,
  "size": 20
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `productName` | 否 | 名称模糊匹配 |
| `categoryId` | 否 | 分类 ID 精确匹配 |
| `productStatus` | 否 | 0=下架 / 1=上线 / null=全部 |
| `productNo` | 否 | 编号精确匹配 |
| `current` | 是 | 默认 1 |
| `size` | 是 | 默认 20,上限 100 |

响应:`PageResult<MallProductAdminResponse>`,含 `stock` / `stockLocked` / `soldCount` / `viewCount` 等 P 端字段。

---

### 18.2 P 端优惠券 V2.0 6 态状态机(ADR-405/411/420)

#### 18.2.1 状态枚举(`CouponStatus`)

| code | 名称 | 说明 | 可编辑 |
|---|---|---|---|
| 0 | `DRAFT` 待发布 | 已保存未发布 | ✅ 全字段 |
| 1 | `SCHEDULED` 待上线 | 已发布但未到领取时间(`receiveValidFrom` 在未来) | 🔶 仅限领上限 `perLimit` / 追加库存 |
| 2 | `ACTIVE` 上线中 | 正在发放,C 端领券中心可见 | 🔶 同 SCHEDULED |
| 3 | `PAUSED` 已暂停 | 运营手动暂停,C 端不可见,已领券仍可用 | 🔶 同 SCHEDULED |
| 4 | `VOIDED` 已作废 | 强制作废(不可逆) | ❌ |
| 5 | `ENDED` 已结束 | 系统自动(领到期到 / 库存清零) | ❌ |
| 99 | `OFFLINE` 已下架 | 兼容旧逻辑,类终态 | ❌ |

> **旧 4 态迁移**(`mall_coupon_v2_migration.sql` 必须在代码上线前执行):
> - 旧 1=进行中 → 新 2=上线中(直接跳,不经过 SCHEDULED)
> - 旧 2=已结束 → 新 5=已结束
> - 旧 3=已下架 → 新 99=已下架
> - 旧 0=未开始 → 新 0=待发布(语义已变,原"未到生效时间",新"草稿",由运营重新发布)

#### 18.2.2 状态机转换矩阵

```
DRAFT(0) ──publish──→ SCHEDULED(1) ──领券时间到(Job)──→ ACTIVE(2)
   │                       │                              │  │  │
   │                       │                              │  │  ├──pause──→ PAUSED(3)
   │                       │                              │  │  │             │
   │                       │                              │  │  │   └──resume──→ ACTIVE
   │                       │                              │  │  │
   │                       │                              │  │  ├──void──→ VOIDED(4)
   │                       │                              │  │  │
   │                       │                              │  │  ├──Job 过期/库存清零──→ ENDED(5)
   │                       │                              │  │  │
   │                       │                              │  │  └──offline──→ OFFLINE(99)
   │                       │                              │  │
   └──publish(已到领券时间)──────────────────────────────────┘  │
                                                                │
                                          VOIDED/ENDED/OFFLINE  │
                                              (终态,不可逆)    │
```

CAS 保护:状态转换通过 `UPDATE ... WHERE coupon_status = #{from}` 实现,失败抛 `52413 MALL_COUPON_STATUS_INVALID`。

#### 18.2.3 V2.0 新增字段(`MallCouponCreateRequest`)

| 字段 | 必填 | 说明 |
|---|---|---|
| `isStackable` | 否 | 是否可与其他券叠加(默认 false) |
| `scopeProductIds` | 否 | useScope=2 时必填,逗号分隔商品 ID |
| `receiveType` | 是 | `CENTER`=领券中心 / `CODE`=兑换码(默认 CENTER) |
| `exchangeCode` | 否 | receiveType=CODE 时必填(≤20 字符) |
| `receiveValidFrom` | 否 | 领取开始时间(null=即时起) |
| `receiveValidUntil` | 否 | 领取结束时间(null=长期有效) |
| `useValidType` | 是 | 0=固定范围(配 validFrom+validUntil)/ 1=相对天数(配 validDays) |
| `validDays` | 否 | useValidType=1 时必填,领券后 N 天可用 |

> **旧字段** `validFrom` / `validUntil` / `totalCount` / `perLimit` 含义不变;`useValidType=0` 时 validFrom/validUntil 必填。

#### 18.2.4 P 端 `POST /api/admin/mall/coupon/page` — 多维筛选

请求体:`MallCouponAdminPageRequest`
```json
{
  "keyword": "新人",
  "couponType": 0,
  "couponStatus": 2,
  "receiveType": "CENTER",
  "current": 1,
  "size": 20
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `keyword` | 否 | 名称模糊(≤40 字符) |
| `couponType` | 否 | 0-满减 1-折扣 2-固定 |
| `couponStatus` | 否 | 0/1/2/3/4/5/99 |
| `receiveType` | 否 | `CENTER` / `CODE` |
| `current` | 否 | 默认 1 |
| `size` | 否 | 默认 20,上限 100 |

响应:`PageResult<MallCouponAdminResponse>`

#### 18.2.5 P 端 `POST /api/admin/mall/coupon/detail?couponId=<id>`

响应:`Result<MallCouponDetailResponse>`,含 `stats`(receivedCount/usedCount/expiredCount/usageRate)+ `operations`(canEdit/canPublish/canPause/canResume/canVoid/canOffline/canDelete/canAddStock 权限对象)。

```json
{
  "code": 0,
  "data": {
    "id": 1,
    "couponName": "新人满 50 减 10",
    "couponType": 0,
    "couponStatus": 2,
    "couponStatusName": "上线中",
    "receiveType": "CENTER",
    "receiveValidFrom": "2026-07-20 00:00:00",
    "receiveValidUntil": "2026-08-20 23:59:59",
    "useValidType": 0,
    "validFrom": "2026-07-20 00:00:00",
    "validUntil": "2026-08-31 23:59:59",
    "isStackable": false,
    "totalCount": 1000,
    "remainingCount": 980,
    "perLimit": 1,
    "createTime": "2026-07-15 10:00:00",
    "stats": {
      "receivedCount": 20,
      "usedCount": 5,
      "expiredCount": 0,
      "usageRate": 0.25
    },
    "operations": {
      "canEdit": true,
      "canPublish": false,
      "canPause": true,
      "canResume": false,
      "canVoid": true,
      "canOffline": true,
      "canDelete": false,
      "canAddStock": true
    }
  }
}
```

> 前端按 `operations.*` 渲染按钮 enabled/disabled。

#### 18.2.6 P 端 `POST /api/admin/mall/coupon/publish?couponId=<id>`

`DRAFT(0) → SCHEDULED(1)` 或 `ACTIVE(2)`(根据 `receiveValidFrom`):
- `receiveValidFrom` 在未来 → SCHEDULED,等 `CouponScheduleActivateJob` 在到点时转 ACTIVE
- `receiveValidFrom` 为空或已过 → 直接 ACTIVE

非 DRAFT 状态调用抛 `52413`。

#### 18.2.7 P 端 `POST /api/admin/mall/coupon/pause?couponId=<id>`

`ACTIVE(2) → PAUSED(3)`。C 端领券中心立即不可见,**已领取的券仍可使用**。

#### 18.2.8 P 端 `POST /api/admin/mall/coupon/resume?couponId=<id>`

`PAUSED(3) → ACTIVE(2)`。

#### 18.2.9 P 端 `POST /api/admin/mall/coupon/void?couponId=<id>&reason=xxx`

`ACTIVE(2) → VOIDED(4)`(不可逆)。**已领取的券仍可使用至 valid_until 到期**(由 `CouponExpireProcessJob` 处理)。

`reason` 可选(≤200 字符,写入日志)。

#### 18.2.10 P 端 `POST /api/admin/mall/coupon/offline?couponId=<id>`

`DRAFT(0) / SCHEDULED(1) / ACTIVE(2) → OFFLINE(99)`。类终态,不可再发布。

> 与旧版 `/offline`(单 1→3)语义不同,前端需调整。

#### 18.2.11 P 端 `POST /api/admin/mall/coupon/stock` — 追加库存

请求体:`MallCouponStockAdjustRequest`
```json
{ "couponId": 1, "addCount": 500 }
```

- 仅 `ACTIVE(2)` 可追加,其他状态抛 `52413`
- CAS:`UPDATE ... SET total_count = total_count + #{addCount}, remaining_count = remaining_count + #{addCount}`
- `addCount` 必须 > 0

#### 18.2.12 P 端 `POST /api/admin/mall/coupon/delete?couponId=<id>`

- 仅 `DRAFT(0)` 或 `OFFLINE(99)` 可删
- 若已有领取记录(`user_coupon`)抛 `52415 MALL_COUPON_HAS_RECEIVE_RECORDS`
- 逻辑删除(del_flag=1)

#### 18.2.13 定时任务(2 个,均 `@Scheduled`)

| 任务类 | cron | 说明 |
|---|---|---|
| `CouponScheduleActivateJob` | `0 */5 * * * ?` | 每 5 分钟扫一次 SCHEDULED 状态的券,`receiveValidFrom` 已到点 → ACTIVE |
| `CouponExpireProcessJob` | `0 0 2 * * ?` | 每天凌晨 2 点扫 ACTIVE+SCHEDULED 的 `receiveValidUntil` 过期 / 库存清零 → ENDED;同时清理 user_coupon 中已过期的状态 |

---

### 18.3 P 端订单 V1.2(ADR-412/413/417/418)

#### 18.3.1 新增表与字段

- `business_mall_order_log`:订单操作日志(action/from_status/to_status/operator_id/operator_type/remark/action_time)
- `business_mall_order.remark_internal`:客服内部备注(与 `order_remark` 分离,ADR-412)
- `business_mall_order.is_refunded`:是否已退款标记(V2.1,ADR-414)
- `business_mall_order_item.is_gift`:是否赠品(ADR-417)
- `business_mall_order_item.gift_freight`:赠品分摊运费

#### 18.3.2 `POST /api/admin/mall/order/detail?orderId=<id>`

响应:`MallOrderResponse`,字段同 C 端 detail,额外含 `buyerAccountId` / `receiverName` / `receiverPhone` / `fullAddress` / `remarkInternal` / `isRefunded`。

#### 18.3.3 `POST /api/admin/mall/order/batch/ship` — 批量发货(ADR-413)

每条独立事务(`@Transactional(propagation=REQUIRES_NEW)`),单条失败不影响其他条。

请求体:`MallOrderBatchShipRequest`
```json
{
  "items": [
    { "orderId": 1001, "shippingCompany": "shunfeng", "shippingNo": "SF001" },
    { "orderId": 1002, "shippingCompany": "shunfeng", "shippingNo": "SF002" },
    { "orderId": 1003, "shippingCompany": "shunfeng", "shippingNo": "SF003" }
  ]
}
```

响应:`Result<MallOrderBatchShipResponse>`
```json
{
  "code": 0,
  "data": {
    "total": 3,
    "successCount": 2,
    "failedCount": 1,
    "failedItems": [
      { "orderId": 1003, "reason": "订单状态不允许发货(当前=已发货)" }
    ]
  }
}
```

**前端交互建议**:批量发货后按 `failedItems` 提示失败明细,成功的无需重发。每条都会写 `business_mall_order_log`(action=BATCH_SHIP 或 SHIP)。

#### 18.3.4 `POST /api/admin/mall/order/smart/ship` — 智能发货(ADR-418 方案 A)

按收货地址自动匹配快递公司(地址映射器),无需运营手动选物流。**只处理 status=PENDING_SHIP(1) 且无 shippingNo 的订单**,跳过其他状态。

请求参数(Query):
- `shippingCompany`(必填):默认快递公司编码,地址映射不到时使用
- `shippingNoPrefix`(可选):快递单号前缀,后端按 `前缀 + 时间戳 + 自增序列` 生成

响应:同 §18.3.3 `MallOrderBatchShipResponse`。

> 方案 A 仅做"地址→公司"映射;方案 B(按 SKU 库存位置选仓)和方案 C(对接第三方电子面单 API)本期未实现。

#### 18.3.5 `POST /api/admin/mall/order/close` — 运营关闭订单

区别于 C 端 `/api/mall/order/cancel`(用户主动):本接口由运营在 P 端发起,可关闭任意非 COMPLETED/CANCELLED 状态的订单。

请求体:`MallOrderCloseRequest`
```json
{
  "orderId": 1001,
  "closeReason": "用户投诉商品质量问题,运营关闭",
  "remarkInternal": "已联系用户补发"
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `orderId` | 是 | 订单 ID |
| `closeReason` | 是 | 关闭原因(≤200 字符) |
| `remarkInternal` | 否 | 客服内部备注(≤500 字符,写入 `remark_internal`) |

**副作用**(同事务):
- 状态 → CANCELLED(4)
- 已支付订单:库存回滚(stock_locked -= qty)+ 券回滚(UNUSED)+ 积分解冻
- 写 `business_mall_order_log`(action=CLOSE)

#### 18.3.6 `POST /api/admin/mall/order/remark` — 更新内部备注(ADR-412)

仅更新 `remark_internal`,不影响订单状态或 C 端可见的 `order_remark`。

请求体:`MallOrderInternalRemarkUpdateRequest`
```json
{ "orderId": 1001, "remarkInternal": "客户第二次投诉,加急处理" }
```

- `remarkInternal` 传 null = 清空
- 写 `business_mall_order_log`(action=UPDATE_REMARK)

#### 18.3.7 `POST /api/admin/mall/order/logs?orderId=<id>` — 操作日志时间线

响应:`Result<List<MallOrderLogResponse>>`
```json
{
  "code": 0,
  "data": [
    {
      "id": 1,
      "orderId": 1001,
      "action": "CREATE",
      "fromStatus": null,
      "toStatus": 0,
      "operatorId": 100,
      "operatorType": "USER",
      "remark": null,
      "actionTime": "2026-07-20 10:00:00"
    },
    {
      "id": 2,
      "action": "PAY",
      "fromStatus": 0,
      "toStatus": 1,
      "operatorId": 100,
      "operatorType": "USER",
      "actionTime": "2026-07-20 10:01:00"
    },
    {
      "id": 3,
      "action": "SHIP",
      "fromStatus": 1,
      "toStatus": 2,
      "operatorId": 1,
      "operatorType": "ADMIN",
      "remark": "SF1234567890",
      "actionTime": "2026-07-20 11:00:00"
    }
  ]
}
```

| action | 说明 |
|---|---|
| `CREATE` | 下单 |
| `CANCEL` | 用户取消 |
| `PAY` | 支付成功 |
| `SHIP` | 单条发货 |
| `BATCH_SHIP` | 批量发货 |
| `SMART_SHIP` | 智能发货 |
| `CONFIRM` | 确认收货 |
| `CLOSE` | 运营关闭 |
| `UPDATE_REMARK` | 更新内部备注 |

`operatorType`:`ADMIN`(P 端)/ `USER`(C 端)/ `SYSTEM`(定时任务/回调)

---

### 18.4 P 端售后 V2.1(ADR-414/415)

#### 18.4.1 新增字段

- `business_mall_order.is_refunded`:订单是否已退款(0/1),退款成功后置 1,用于 P 端订单列表过滤"已退款订单"

#### 18.4.2 `POST /api/admin/mall/aftersale/page` — 列表(扩展)

请求体新增 `isRefunded` 筛选:
```json
{
  "aftersaleStatus": null,
  "isRefunded": 1,
  "current": 1,
  "size": 10
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `aftersaleStatus` | 否 | 同 V2.0(0-6) |
| `isRefunded` | 否 | null=全部 / 0=未退款订单 / 1=已退款订单 |
| `current` | 否 | 默认 1 |
| `size` | 否 | 默认 10 |

#### 18.4.3 `POST /api/admin/mall/aftersale/detail?aftersaleId=<id>`

响应:`MallAftersaleResponse`,含完整字段(申请信息 + 审核时间线 + 退款结果 + 关联订单信息),供 P 端详情页渲染。

#### 18.4.4 `POST /api/admin/mall/aftersale/batch/audit` — 批量审核(CAS)

每条 CAS 保护,部分成功 + 失败明细返回。

请求体:`MallAftersaleBatchAuditRequest`
```json
{
  "items": [
    { "aftersaleId": 2001, "auditResult": 1 },
    { "aftersaleId": 2002, "auditResult": 2, "rejectReason": "用户已使用,无法退款" }
  ],
  "auditRemark": "2026-07-20 批量审核"
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `items[].aftersaleId` | 是 | 售后单 ID |
| `items[].auditResult` | 是 | 1-通过 / 2-拒绝 |
| `items[].rejectReason` | auditResult=2 时必填 | 拒绝原因(≤200 字符) |
| `auditRemark` | 否 | 批量审核公共备注(≤200 字符) |

响应:`Result<MallAftersaleBatchAuditResponse>`
```json
{
  "code": 0,
  "data": {
    "total": 2,
    "successCount": 1,
    "failedCount": 1,
    "failedItems": [
      { "aftersaleId": 2002, "reason": "售后单状态不允许审核(当前=已拒绝)" }
    ]
  }
}
```

**审核逻辑**:每条按 §8.13.9 单条 audit 流程执行(状态机 + 退款副作用),失败原因返回在 `failedItems[].reason`。

---

### 18.5 异常订单管理(ADR-404,新模块)

#### 18.5.1 模块概述

集中管理重复支付 / 重复下单 / 退款失败 / 回调丢失 / 金额不一致等异常订单,提供 P 端独立页面(与售后区分:`/api/admin/aftersale/exception/*`,而非 `/api/admin/mall/aftersale/*`)。

**包路径**:`com.hx.udp.ykzshq.aftersale.*`(顶级包,与 mall 平级,对应设计文档目录结构)。

#### 18.5.2 状态机(`ExceptionStatus`)

| code | 名称 | 说明 |
|---|---|---|
| 0 | `PENDING` 待处理 | 新建,未指派 |
| 1 | `IN_PROGRESS` 处理中 | 已指派 handler,处理中 |
| 2 | `RESOLVED` 已解决 | 处理完成 |
| 3 | `IGNORED` 已忽略 | 误报或无需处理 |

**转换矩阵**(由 `canTransitTo` 校验,CAS 保护):
```
PENDING(0) ──assign/advance──→ IN_PROGRESS(1) ──advance──→ RESOLVED(2)
   │                              │                              │
   │                              ├──advance──→ IGNORED(3)        ├──reopen──→ PENDING
   │                              │                              │
   └──ignore──→ IGNORED(3)        └──restore──→ PENDING(0)       │
                                                                │
                                          IGNORED(3) ──reopen──→ PENDING(0)
```

#### 18.5.3 异常类型(`ExceptionType`)

| code | 名称 |
|---|---|
| `DUP_PAY` | 重复支付 |
| `DUP_ORDER` | 重复下单 |
| `REFUND_FAIL` | 退款失败 |
| `CALLBACK_LOST` | 回调丢失 |
| `AMOUNT_MISMATCH` | 金额不一致 |
| `OTHER` | 其他异常 |

#### 18.5.4 `POST /api/admin/aftersale/exception/page` — 分页

请求体:`ExceptionOrderPageRequest`
```json
{
  "exceptionType": "REFUND_FAIL",
  "handleStatus": 0,
  "keyword": "EX-",
  "dateFrom": "2026-07-01 00:00:00",
  "dateTo": "2026-07-31 23:59:59",
  "current": 1,
  "size": 20
}
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `exceptionType` | 否 | DUP_PAY/DUP_ORDER/REFUND_FAIL/CALLBACK_LOST/AMOUNT_MISMATCH/OTHER |
| `handleStatus` | 否 | 0/1/2/3 |
| `keyword` | 否 | 异常编号 / 订单号 模糊 |
| `dateFrom` / `dateTo` | 否 | 创建时间范围 |
| `current` | 是 | 默认 1 |
| `size` | 是 | 默认 20,上限 100 |

响应:`PageResult<ExceptionOrderResponse>`
```json
{
  "records": [{
    "id": 1,
    "exceptionNo": "EX-240720-001",
    "orderId": 1001,
    "orderNo": "MO26072010001234",
    "exceptionType": "REFUND_FAIL",
    "exceptionTypeName": "退款失败",
    "exceptionDesc": "微信退款接口返回 SYSTEM_ERROR",
    "involveAmount": 99.00,
    "detectSource": "RECONCILE",
    "handleStatus": 0,
    "handleStatusName": "待处理",
    "handlerId": null,
    "handleResult": null,
    "relatedRefundId": null,
    "handleTime": null,
    "createTime": "2026-07-20 10:00:00",
    "updateTime": "2026-07-20 10:00:00"
  }],
  "total": 1, "current": 1, "size": 20, "pages": 1
}
```

#### 18.5.5 `POST /api/admin/aftersale/exception/detail?id=<id>`

响应:`Result<ExceptionOrderResponse>`,字段同列表单条。

#### 18.5.6 `POST /api/admin/aftersale/exception/ignore` — 批量忽略

请求体:`ExceptionOrderBatchIgnoreRequest`
```json
{ "ids": [1, 2, 3], "handleResult": "误报,确认无异常" }
```

- CAS:`UPDATE ... SET handle_status = 3 WHERE id IN (...) AND handle_status IN (0, 1)`(仅 PENDING/IN_PROGRESS 可忽略)
- 写 `handleResult` + `handlerId`(HeaderContext.accountId)+ `handleTime`
- 响应:`Result<Integer>`(成功忽略条数)

#### 18.5.7 `POST /api/admin/aftersale/exception/restore?id=<id>`

`IN_PROGRESS(1) → PENDING(0)`。撤销指派,清空 handlerId。

#### 18.5.8 `POST /api/admin/aftersale/exception/reopen?id=<id>`

`RESOLVED(2) / IGNORED(3) → PENDING(0)`。已解决/已忽略的异常单重新打开。

#### 18.5.9 `POST /api/admin/aftersale/exception/refund` — 发起退款

针对 `REFUND_FAIL` / `AMOUNT_MISMATCH` 等需退款的异常单,调用 `MallAftersaleService` 走真实退款流程。

请求体:`ExceptionOrderRefundRequest`
```json
{ "id": 1, "refundAmount": 99.00, "reason": "原退款失败,人工核实后退款" }
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | 是 | 异常订单 ID |
| `refundAmount` | 否 | 退款金额(默认=involveAmount) |
| `reason` | 否 | 退款原因(≤200 字符) |

**副作用**:
- 调 `PayStrategy.refund`(prod=微信支付 V3,dev=Mock 成功)
- 写 `related_refund_id`(关联 mall_aftersale_info.id)
- 状态:0/1 → 2(RESOLVED)
- 失败抛 `53005 EXCEPTION_REFUND_FAILED`

#### 18.5.10 `POST /api/admin/aftersale/exception/retry-refund?id=<id>`

重试上一次失败的退款。仅 `handle_status=0 或 1` 且 `exceptionType=REFUND_FAIL` 可重试。

#### 18.5.11 `POST /api/admin/aftersale/exception/assign` — 指派处理人

请求体:`ExceptionOrderAssignRequest`
```json
{ "id": 1, "handlerId": 1001, "handleResult": "指派张三处理" }
```

- 状态:PENDING(0) → IN_PROGRESS(1)
- `handlerId` 必填(非空),否则抛 `53004 EXCEPTION_HANDLER_REQUIRED`
- `handleResult` 可选

#### 18.5.12 `POST /api/admin/aftersale/exception/advance` — 推进状态(CALLBACK_LOST 专用)

CALLBACK_LOST 类型需运营手动确认状态推进。

请求体:`ExceptionOrderAdvanceRequest`
```json
{ "id": 1, "targetStatus": 2, "handleResult": "已补单回调,订单状态已修正" }
```

| 字段 | 必填 | 说明 |
|---|---|---|
| `id` | 是 | 异常订单 ID |
| `targetStatus` | 是 | 0/1/2/3,需符合状态机 |
| `handleResult` | 否 | 处理结果说明 |

#### 18.5.13 `POST /api/admin/aftersale/exception/stats` — 各状态统计

响应:`Result<ExceptionOrderStatsResponse>`
```json
{
  "code": 0,
  "data": {
    "totalCount": 50,
    "pendingCount": 10,
    "inProgressCount": 5,
    "resolvedCount": 30,
    "ignoredCount": 5
  }
}
```

#### 18.5.14 `POST /api/admin/aftersale/exception/export`

请求体同 §18.5.4,响应 `Result<List<ExceptionOrderResponse>>`(不分页全量,前端按 Excel 导出)。

#### 18.5.15 `POST /api/admin/aftersale/exception/count` — 待处理总数(Dashboard 联动)

响应:`Result<Long>`,返回 `handle_status IN (0, 1)` 的总数,供 Dashboard `exceptionCount` 字段使用。

#### 18.5.16 错误码段位(`53xxx`)

| code | 名称 | 说明 |
|---|---|---|
| 53001 | EXCEPTION_NOT_FOUND | 异常订单不存在 |
| 53002 | EXCEPTION_STATUS_INVALID | 状态不允许此操作(状态机校验失败) |
| 53003 | EXCEPTION_TYPE_INVALID | 异常类型无效 |
| 53004 | EXCEPTION_HANDLER_REQUIRED | 处理人必填 |
| 53005 | EXCEPTION_REFUND_FAILED | 退款发起失败 |
| 53006 | EXCEPTION_ALREADY_RESOLVED | 异常订单已解决,不可重复处理 |

---

### 18.6 Dashboard 异常订单接入(P1-#8)

#### 18.6.1 已修复占位

- `DashboardServiceImpl.getOverview()` 中 `exceptionCount` 由硬编码 `0L` 改为查询 `business_exception_order WHERE handle_status IN (0, 1)` 的真实计数
- `getPendingItems()` 中 `exception` Section 由硬编码空列表改为查最新 LIMIT 条异常订单列表

#### 18.6.2 联调验证

调用 `POST /api/admin/dashboard/overview` 后,响应 `exceptionCount` 字段应反映真实待处理异常订单数(非 0)。

调用 `POST /api/admin/dashboard/pending/items`(body `{"itemTypes":["exception"]}`)应返回真实异常订单列表。

> **保留 TODO**:`getQuickEntries()` 仍按角色矩阵硬编码 8 个入口,角色权限过滤待 UDP IAM 接入后实现(不在本期)。

---

### 18.7 shop 营业时间 stub 修复(P1-#7)

`ShopBusinessHourServiceImpl.saveAll(shopId, hours)` 已实现:
- `@Transactional(rollbackFor = Exception.class)` 单事务
- 先按 `shop_id` 物理删旧(`LambdaQueryWrapper.delete`)
- 再批量插新(逐条 `insert`)

> 物理删而非逻辑删:营业时间表无审计需求,且配置型数据不需要 del_flag 软删恢复。原 stub 抛 `UnsupportedOperationException("M4 实现")` 已消除。

---

### 18.8 V1.4 DDL/SQL 变更清单(数据库迁移顺序)

**上线前必须按以下顺序执行**,顺序错误会导致代码启动失败:

| 序 | 文件 | 说明 | 必须先于 |
|---|---|---|---|
| 1 | `db/mall_coupon_v2_migration.sql` | 优惠券 4 态→6 态状态码迁移 + 7 字段新增 | V1.4 代码上线 |
| 2 | `db/mall_order_alter_v1_2.sql` | order 加 remark_internal + is_refunded;order_item 加 is_gift + gift_freight | V1.4 代码上线 |
| 3 | `db/mall_stock_log_ddl.sql` | 商品库存日志表(新) | 商品/订单服务启动 |
| 4 | `db/mall_order_log_ddl.sql` | 订单操作日志表(新) | 订单服务启动 |
| 5 | `db/aftersale_exception_order_ddl.sql` | 异常订单表(新) | 异常订单服务启动 |

**校验脚本**(上线后执行):

```sql
-- 1) 优惠券状态迁移校验:应为 0 行
SELECT id, coupon_name, coupon_status FROM business_mall_coupon
WHERE coupon_status NOT IN (0, 1, 2, 3, 4, 5, 99);
-- 预期: 全部为 0/2/5/99(迁移后)+ 0/1/2/3/4/5/99(新建)

-- 2) V2.0 字段填充校验
SELECT
  COUNT(*) AS total,
  SUM(CASE WHEN receive_type IS NOT NULL THEN 1 ELSE 0 END) AS with_receive_type,
  SUM(CASE WHEN use_valid_type IS NOT NULL THEN 1 ELSE 0 END) AS with_use_valid_type,
  SUM(CASE WHEN is_stackable IS NOT NULL THEN 1 ELSE 0 END) AS with_is_stackable
FROM business_mall_coupon;
-- 预期: 三个字段均 = total

-- 3) 异常订单表存在性校验
SHOW TABLES LIKE 'business_exception_order';
-- 预期: 1 行

-- 4) 订单字段校验
SHOW COLUMNS FROM business_mall_order LIKE 'remark_internal';
SHOW COLUMNS FROM business_mall_order LIKE 'is_refunded';
SHOW COLUMNS FROM business_mall_order_item LIKE 'is_gift';
SHOW COLUMNS FROM business_mall_order_item LIKE 'gift_freight';
-- 预期: 各 1 行
```

---

### 18.9 联调时序(关键场景)

#### 18.9.1 商品上下架 + 库存调整

```
1. POST /api/admin/mall/product/create  → 新商品 ID(productStatus=0)
2. POST /api/admin/mall/product/online?productId=1  → status: 0→1(CAS)
3. POST /api/admin/mall/product/stock  → CAS 调库存 + 写日志
4. POST /api/admin/mall/product/stock/logs?productId=1  → 查日志验证
5. POST /api/admin/mall/product/offline?productId=1  → status: 1→0(CAS)
```

#### 18.9.2 优惠券 V2.0 完整生命周期

```
1. POST /api/admin/mall/coupon/create  → couponId(productStatus=DRAFT)
2. POST /api/admin/mall/coupon/publish?couponId=1  → SCHEDULED 或 ACTIVE(按时间)
3. (到点) CouponScheduleActivateJob 自动 → ACTIVE
4. POST /api/admin/mall/coupon/pause?couponId=1  → PAUSED
5. POST /api/admin/mall/coupon/resume?couponId=1  → ACTIVE
6. POST /api/admin/mall/coupon/void?couponId=1&reason=xxx  → VOIDED(不可逆)
   或:(到期) CouponExpireProcessJob 自动 → ENDED
7. POST /api/admin/mall/coupon/detail?couponId=1  → 查看 stats + operations
```

#### 18.9.3 订单批量发货(部分成功)

```
1. POST /api/admin/mall/order/batch/ship
   body: { "items": [
     {"orderId": 1001, "shippingCompany": "shunfeng", "shippingNo": "SF001"},
     {"orderId": 1002, "shippingCompany": "shunfeng", "shippingNo": "SF002"},
     {"orderId": 1003, "shippingCompany": "shunfeng", "shippingNo": "SF003"}
   ]}
   响应: { "total":3, "successCount":2, "failedCount":1, "failedItems":[{"orderId":1003,...}] }
2. 前端按 failedItems 提示失败,无需重发成功的
3. POST /api/admin/mall/order/logs?orderId=1001  → 查 BATCH_SHIP 日志
```

#### 18.9.4 异常订单完整流程

```
1. (系统检测异常,写入 business_exception_order,handle_status=0)
2. POST /api/admin/aftersale/exception/page  → 查看 PENDING 列表
3. POST /api/admin/aftersale/exception/assign  → 指派 handlerId=1001,status 0→1
4. POST /api/admin/aftersale/exception/refund  → 调微信退款,status 0/1→2
   失败时: 抛 53005,记录 handle_result,允许 retry-refund
5. POST /api/admin/aftersale/exception/retry-refund?id=1  → 重试退款
6. POST /api/admin/aftersale/exception/reopen?id=1  → 已解决的重新打开,status 2/3→0
```

---

### 18.10 已知限制与 TODO

| # | 限制 | 跟踪 |
|---|---|---|
| L1 | 售后部分退款 `gift_freight` 是否退还 | 暂按"不退"实现(行业惯例),挂 D-501 待产品确认 |
| L2 | 优惠券 `usedCount` 暂用子查询,中期可加冗余字段 | D-502 |
| L3 | 智能发货仅实现方案 A(地址映射),方案 B/C 后续 | D-503 |
| L4 | Dashboard `getQuickEntries()` 角色矩阵未实现 | 待 UDP IAM 接入,本期保留 TODO |
| L5 | points 票据 OCR 仍为 mock,真实化需独立子计划 | 不在本期 |
| L6 | 异常订单的"自动检测"(RULE_ENGINE / RECONCILE)本期仅做表结构 + 手动处理,自动规则引擎后续 | 后续工作 |

---

> - [CLAUDE.md](../../CLAUDE.md) — UDP 规范与项目约定
> - [shop_integration_test.md](shop_integration_test.md) — 端到端 curl 联调脚本
> - [详细设计/shop/](../../../详细设计/shop/) — shop 域设计文档(含 P 端分类管理/直管)
> - [详细设计/location/](../../../详细设计/location/) — location 域设计文档
> - [详细设计/mall/](../../../详细设计/mall/) — mall 域 4 份设计文档(商城购物/优惠券/物流/售后)
> - [详细设计/points/](../../../详细设计/points/) — points 域设计文档(积分体系/自助积分)
> - [详细设计/message/](../../../详细设计/message/) — message 域设计文档(消息中心 V2.0)
> - [详细设计/activity/](../../../详细设计/activity/) — activity 域设计文档(社区活动 V3.0)
> - [详细设计/system/](../../../详细设计/system/) — system 域设计文档(P 端工作台 V2.0)
> - [详细设计/complaint/](../../../详细设计/complaint/) — complaint 域设计文档(投诉建议处置)
> - [详细设计/complaint/](../../../详细设计/complaint/) — complaint 域设计文档(投诉建议处置)
