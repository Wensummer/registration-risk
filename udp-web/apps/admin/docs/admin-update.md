# yg-yygl 上游代码合并流程

## 1. 添加上游远程源

```bash
git remote add udp-remote <上游仓库地址>
```

## 2. 拉取上游代码

```bash
git fetch udp-remote master
```

## 3. Squash 合并

```bash
git merge --squash --allow-unrelated-histories udp-remote/master
```

## 4. 解决冲突

> - `udp-web/packages` 目录：除带有 `modify` 标记的文件保留本地修改外，其余文件全部按照上游版本合并。
> - 其他文件：自行合并，不使用上游版本。

## 5. 暂存并提交

```bash
git add .
git commit -m "merge: 合并udp-web-8.1.3迭代版本代码"
```

## 6. 清理远程源（可选）

```bash
git remote remove udp-remote
```