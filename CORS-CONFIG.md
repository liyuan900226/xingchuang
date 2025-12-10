# 服务器端 CORS 配置说明

为了让 Web 端能够正常使用图片合成功能，服务器需要配置 CORS 响应头。

## 需要配置的接口

1. **图片资源** - `/upload/image/**`
2. **API 接口** - `/api/**`

## 配置方法

### Nginx 配置

在 Nginx 配置文件中添加：

```nginx
location /xingchuang {
    # 允许所有域名访问（生产环境建议指定具体域名）
    add_header 'Access-Control-Allow-Origin' '*' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization' always;
    
    # 处理 OPTIONS 预检请求
    if ($request_method = 'OPTIONS') {
        return 204;
    }
    
    # 其他配置...
}
```

### Node.js/Express 配置

```javascript
const cors = require('cors');

// 允许所有域名
app.use(cors());

// 或者指定特定域名
app.use(cors({
  origin: ['http://localhost:3000', 'https://yourdomain.com'],
  methods: ['GET', 'POST'],
  credentials: true
}));
```

### Spring Boot 配置

```java
@Configuration
public class CorsConfig {
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        .allowedOrigins("*")
                        .allowedMethods("GET", "POST", "OPTIONS")
                        .allowedHeaders("*");
            }
        };
    }
}
```

### PHP 配置

```php
<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] == 'OPTIONS') {
    http_response_code(204);
    exit();
}
?>
```

## 生产环境建议

生产环境建议将 `Access-Control-Allow-Origin: *` 改为具体的域名：

```
Access-Control-Allow-Origin: https://yourdomain.com
```

这样更安全，只允许指定的域名访问。

## 测试 CORS 配置

配置完成后，可以在浏览器控制台测试：

```javascript
fetch('http://121.43.27.99/xingchuang/upload/image/test.png')
  .then(response => console.log('CORS 配置成功'))
  .catch(error => console.error('CORS 配置失败', error))
```

如果没有报错，说明 CORS 配置成功。
