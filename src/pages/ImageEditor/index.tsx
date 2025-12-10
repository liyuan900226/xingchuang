import React, { useState, useRef, useEffect } from 'react'
import axios from 'axios'
import { Button, Card, Input, message, Modal, Spin, Upload, Typography, Space } from 'antd'
import { UploadOutlined, ReloadOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons'
import './index.scss'

const { TextArea } = Input
const { Text } = Typography

const baseUrl = 'http://121.43.27.99/xingchuang'

interface ImageTransform {
  x: number
  y: number
  scale: number
}

interface BackgroundImage {
  id: number
  src: string
  name: string
}

const ImageEditor: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string>('')
  const [selectedBgIndex, setSelectedBgIndex] = useState<number>(0)
  const [transform, setTransform] = useState<ImageTransform>({ x: 0, y: 0, scale: 1 })
  const [backgroundImages, setBackgroundImages] = useState<BackgroundImage[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [remark, setRemark] = useState<string>('')
  const [submitting, setSubmitting] = useState<boolean>(false)
  const [editAreaHeight, setEditAreaHeight] = useState<number>(500)
  const [editAreaWidth, setEditAreaWidth] = useState<number>(375)
  const [userImageSize, setUserImageSize] = useState<{ width: number; height: number }>({ width: 375, height: 500 })
  const [previewImage, setPreviewImage] = useState<string>('')
  const [showPreview, setShowPreview] = useState<boolean>(false)
  const [generating, setGenerating] = useState<boolean>(false)
  
  const editAreaRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const userImageRef = useRef<HTMLImageElement>(null)
  
  const touchStartRef = useRef<{ x: number; y: number; distance: number } | null>(null)
  const transformStartRef = useRef<ImageTransform>({ x: 0, y: 0, scale: 1 })
  const isDraggingRef = useRef<boolean>(false)

  useEffect(() => {
    if (editAreaRef.current) {
      const width = editAreaRef.current.offsetWidth
      setEditAreaWidth(width)
    }
  }, [])

  useEffect(() => {
    fetchBackgroundImages()
  }, [])

  useEffect(() => {
    if (backgroundImages.length > 0 && editAreaWidth > 0) {
      const bgImg = backgroundImages[selectedBgIndex]
      const img = new Image()
      img.onload = () => {
        const ratio = img.height / img.width
        const height = editAreaWidth * ratio
        setEditAreaHeight(height)
      }
      img.src = bgImg.src
    }
  }, [selectedBgIndex, backgroundImages, editAreaWidth])

  const fetchBackgroundImages = async () => {
    try {
      setLoading(true)
      const res = await axios.get(`${baseUrl}/api/goods/get`)
      
      if (res.data && res.data.data) {
        const images = res.data.data.map((item: any, index: number) => ({
          id: item.id || index + 1,
          src: baseUrl + (item.imageUrl || item.image || item.url || ''),
          name: item.name || `背景${index + 1}`
        }))
        setBackgroundImages(images)
      }
    } catch (err) {
      console.error('获取背景图失败:', err)
      message.error('加载背景图失败')
    } finally {
      setLoading(false)
    }
  }

  const handleFileSelect = (file: File) => {
    const reader = new FileReader()
    reader.onload = (event) => {
      const imagePath = event.target?.result as string
      setSelectedImage(imagePath)
      setTransform({ x: 0, y: 0, scale: 1 })
      
      const img = new Image()
      img.onload = () => {
        const imgRatio = img.width / img.height
        const displayWidth = editAreaWidth
        const displayHeight = editAreaHeight
        const displayRatio = displayWidth / displayHeight
        
        let width: number, height: number
        if (imgRatio > displayRatio) {
          width = displayWidth
          height = displayWidth / imgRatio
        } else {
          height = displayHeight
          width = displayHeight * imgRatio
        }
        
        const renderScale = 3
        setUserImageSize({ 
          width: width * renderScale, 
          height: height * renderScale 
        })
      }
      img.src = imagePath
    }
    reader.readAsDataURL(file)
    return false
  }

  const getDistance = (touch1: React.Touch, touch2: React.Touch) => {
    const dx = touch1.clientX - touch2.clientX
    const dy = touch1.clientY - touch2.clientY
    return Math.sqrt(dx * dx + dy * dy)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (!selectedImage) return
    e.stopPropagation()
    
    const touches = e.touches
    if (touches.length === 1) {
      touchStartRef.current = {
        x: touches[0].clientX,
        y: touches[0].clientY,
        distance: 0
      }
      transformStartRef.current = { ...transform }
      isDraggingRef.current = true
    } else if (touches.length === 2) {
      const distance = getDistance(touches[0], touches[1])
      touchStartRef.current = {
        x: (touches[0].clientX + touches[1].clientX) / 2,
        y: (touches[0].clientY + touches[1].clientY) / 2,
        distance
      }
      transformStartRef.current = { ...transform }
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!selectedImage || !touchStartRef.current) return
    e.stopPropagation()
    e.preventDefault()
    
    const touches = e.touches
    if (touches.length === 1 && isDraggingRef.current) {
      const deltaX = touches[0].clientX - touchStartRef.current.x
      const deltaY = touches[0].clientY - touchStartRef.current.y
      
      setTransform({
        ...transformStartRef.current,
        x: transformStartRef.current.x + deltaX,
        y: transformStartRef.current.y + deltaY
      })
    } else if (touches.length === 2) {
      const distance = getDistance(touches[0], touches[1])
      const scale = (distance / touchStartRef.current.distance) * transformStartRef.current.scale
      const clampedScale = Math.max(0.5, Math.min(3, scale))
      
      setTransform({
        ...transformStartRef.current,
        scale: clampedScale
      })
    }
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.stopPropagation()
    touchStartRef.current = null
    isDraggingRef.current = false
  }

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!selectedImage) return
    e.stopPropagation()
    
    touchStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      distance: 0
    }
    transformStartRef.current = { ...transform }
    isDraggingRef.current = true
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!selectedImage || !touchStartRef.current || !isDraggingRef.current) return
    e.stopPropagation()
    e.preventDefault()
    
    const deltaX = e.clientX - touchStartRef.current.x
    const deltaY = e.clientY - touchStartRef.current.y
    
    setTransform({
      ...transformStartRef.current,
      x: transformStartRef.current.x + deltaX,
      y: transformStartRef.current.y + deltaY
    })
  }

  const handleMouseUp = (e: React.MouseEvent) => {
    e.stopPropagation()
    touchStartRef.current = null
    isDraggingRef.current = false
  }

  const handleWheel = (e: React.WheelEvent) => {
    if (!selectedImage) return
    e.preventDefault()
    
    const delta = e.deltaY > 0 ? 0.9 : 1.1
    const newScale = Math.max(0.5, Math.min(3, transform.scale * delta))
    
    setTransform({
      ...transform,
      scale: newScale
    })
  }

  const resetTransform = () => {
    setTransform({ x: 0, y: 0, scale: 1 })
  }

  const generateSynthesisImage = (): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!selectedImage || backgroundImages.length === 0 || !canvasRef.current || !userImageRef.current) {
        reject(new Error('缺少必要的图片'))
        return
      }

      const bgImageUrl = backgroundImages[selectedBgIndex].src
      const bgImg = new Image()
      bgImg.crossOrigin = 'anonymous' // 需要服务器配置 CORS
      
      bgImg.onload = () => {
          const canvas = canvasRef.current!
          const ctx = canvas.getContext('2d')!
          
          const templateWidth = bgImg.width
          const templateHeight = bgImg.height
          
          canvas.width = templateWidth
          canvas.height = templateHeight
          
          const displayWidth = editAreaWidth
          const displayHeight = editAreaHeight
          
          // 计算整体缩放比例（模板相对于显示区域的放大倍数）
          const scaleX = templateWidth / displayWidth
          const scaleY = templateHeight / displayHeight
          const uniformScale = scaleX
          
          console.log('=== 合成图生成 ===')
          console.log('显示区域:', displayWidth, 'x', displayHeight)
          console.log('模板尺寸:', templateWidth, 'x', templateHeight)
          console.log('缩放倍数 X:', scaleX, 'Y:', scaleY)
          console.log('用户操作 - 偏移:', transform.x, ',', transform.y, '缩放:', transform.scale)
          
          ctx.clearRect(0, 0, templateWidth, templateHeight)
          
          // userImageSize 是高分辨率渲染尺寸（3倍），需要除以3得到实际显示尺寸
          const displayImgW = userImageSize.width / 3
          const displayImgH = userImageSize.height / 3
          
          // 映射到模板：使用统一的缩放比例
          const templateImgW = displayImgW * uniformScale
          const templateImgH = displayImgH * uniformScale
          
          console.log('图片在显示区域:', displayImgW.toFixed(1), 'x', displayImgH.toFixed(1))
          console.log('图片在模板:', templateImgW.toFixed(1), 'x', templateImgH.toFixed(1))
          
          // 位置映射：都使用统一比例
          const posX = transform.x * uniformScale
          const posY = transform.y * uniformScale
          
          console.log('位置偏移:', posX.toFixed(1), ',', posY.toFixed(1))
          
          // 绘制用户图片：从左上角开始
          ctx.save()
          ctx.translate(posX, posY)
          ctx.scale(transform.scale, transform.scale)
          ctx.drawImage(userImageRef.current!, 0, 0, templateImgW, templateImgH)
          ctx.restore()
          
          // 绘制背景图遮罩层（上层）
          ctx.drawImage(bgImg, 0, 0, templateWidth, templateHeight)
        
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob)
            resolve(url)
          } else {
            reject(new Error('生成图片失败'))
          }
        }, 'image/png', 1)
      }
      
      bgImg.onerror = () => reject(new Error('背景图加载失败'))
      bgImg.src = bgImageUrl + '?timestamp=' + Date.now()
    })
  }

  const uploadFile = async (blob: Blob): Promise<string> => {
    const formData = new FormData()
    formData.append('file', blob, 'image.png')
    
    const res = await axios.post(`${baseUrl}/api/images/file`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    
    if (res.data.code === 1) {
      return res.data.data
    } else {
      throw new Error(res.data.desc || '上传失败')
    }
  }

  const handleGeneratePreview = async () => {
    if (!selectedImage) {
      message.warning('请先选择照片')
      return
    }

    if (!remark.trim()) {
      message.warning('请填写备注')
      return
    }

    setGenerating(true)
    try {
      const synthesisImagePath = await generateSynthesisImage()
      setPreviewImage(synthesisImagePath)
      setShowPreview(true)
    } catch (err) {
      console.error('生成预览失败:', err)
      message.error('生成预览失败')
    } finally {
      setGenerating(false)
    }
  }

  const handleConfirmSubmit = async () => {
    if (!previewImage) return

    try {
      setSubmitting(true)
      setShowPreview(false)

      const originalBlob = await fetch(selectedImage).then(r => r.blob())
      const synthesisBlob = await fetch(previewImage).then(r => r.blob())

      const originalImageUrl = await uploadFile(originalBlob)
      const synthesisImageUrl = await uploadFile(synthesisBlob)

      const saveRes = await axios.post(`${baseUrl}/api/goods/save`, 
        new URLSearchParams({
          synthesis_image: synthesisImageUrl,
          original_image: originalImageUrl,
          remark: remark.trim()
        }),
        {
          headers: { 'content-type': 'application/x-www-form-urlencoded' }
        }
      )

      if (saveRes.data.code === 1) {
        message.success(saveRes.data.desc || '提交成功')
        setSelectedImage('')
        setRemark('')
        setTransform({ x: 0, y: 0, scale: 1 })
        setPreviewImage('')
      } else {
        message.error(saveRes.data.desc || '提交失败')
      }
    } catch (err) {
      console.error('提交失败:', err)
      message.error('提交失败，请重试')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className='image-editor'>
      
      <div className='editor-layout'>
        {/* 左侧：编辑区域 */}
        <Card className='left-panel' title="编辑区域">
          <div 
            className='edit-area'
            ref={editAreaRef}
            style={{ height: `${editAreaHeight}px` }}
            onWheel={handleWheel}
          >
            {selectedImage && (
              <div
                className='user-image-container'
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                <img
                  ref={userImageRef}
                  src={selectedImage}
                  className='user-image'
                  alt='用户图片'
                  draggable={false}
                  style={{
                    width: `${userImageSize.width}px`,
                    height: `${userImageSize.height}px`,
                    transform: `translate(${transform.x}px, ${transform.y}px) scale(${transform.scale / 3})`,
                    transformOrigin: 'top left',
                  }}
                />
              </div>
            )}
            
            {backgroundImages.length > 0 && (
              <img
                src={backgroundImages[selectedBgIndex].src}
                className='background-mask'
                alt='背景图'
                draggable={false}
              />
            )}
            
            {!selectedImage && (
              <div className='placeholder'>
                <Text type="secondary" style={{ fontSize: 16 }}>请选择照片开始编辑</Text>
              </div>
            )}
          </div>

          {selectedImage && (
            <div className='tips'>
              <Text type="secondary">💡 鼠标拖动移动 | 滚轮缩放 | 当前缩放: {transform.scale.toFixed(2)}x</Text>
            </div>
          )}
        </Card>

        {/* 右侧：控制面板 */}
        <div className='right-panel'>
          <Card title="选择背景图" className='control-card'>
            <div className='bg-selector-container'>
              {loading ? (
                <div className='loading-container'>
                  <Spin tip="加载中..." />
                </div>
              ) : backgroundImages.length > 0 ? (
                <div className='bg-scroll-view'>
                  <div className='bg-list'>
                    {backgroundImages.map((bg, index) => (
                      <div 
                        key={bg.id}
                        className={`bg-item ${selectedBgIndex === index ? 'active' : ''}`}
                        onClick={() => setSelectedBgIndex(index)}
                      >
                        <img 
                          src={bg.src}
                          className='bg-thumbnail'
                          alt={bg.name}
                          draggable={false}
                        />
                        <Text className='bg-name'>{bg.name}</Text>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className='empty-container'>
                  <Text type="secondary">暂无背景图</Text>
                </div>
              )}
            </div>
          </Card>

          {selectedImage && (
            <Card title="备注留言" className='control-card'>
              <TextArea
                placeholder='请输入备注信息...'
                value={remark}
                onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setRemark(e.target.value)}
                maxLength={200}
                showCount
                rows={4}
              />
            </Card>
          )}

          <Card title="操作" className='control-card'>
            <Space direction="vertical" style={{ width: '100%' }} size="middle">
              {!selectedImage ? (
                <Upload
                  accept="image/*"
                  showUploadList={false}
                  beforeUpload={handleFileSelect}
                >
                  <Button type="primary" icon={<UploadOutlined />} block size="large">
                    选择照片
                  </Button>
                </Upload>
              ) : (
                <>
                  <Space style={{ width: '100%' }} size="middle">
                    <Upload
                      accept="image/*"
                      showUploadList={false}
                      beforeUpload={handleFileSelect}
                    >
                      <Button icon={<UploadOutlined />}>
                        重选图片
                      </Button>
                    </Upload>
                    
                    <Button icon={<ReloadOutlined />} onClick={resetTransform} style={{ flex: 1 }}>
                      重置位置和大小
                    </Button>
                  </Space>
                  
                  <Button 
                    type="primary" 
                    icon={<CheckOutlined />}
                    onClick={handleGeneratePreview}
                    block
                    size="large"
                  >
                    生成预览并提交
                  </Button>
                </>
              )}
            </Space>
          </Card>
        </div>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* 图片合成中的全屏加载蒙层 */}
      {generating && (
        <div className='loading-overlay'>
          <Spin size="large" tip="图片合成中，请稍候..." />
        </div>
      )}

      {/* 提交中的全屏加载蒙层 */}
      {submitting && (
        <div className='loading-overlay'>
          <Spin size="large" tip="提交中，请稍候..." />
        </div>
      )}

      <Modal
          title="预览合成图"
          open={showPreview}
          onCancel={() => setShowPreview(false)}
          width={600}
          footer={[
            <Button 
              key="back" 
              icon={<CloseOutlined />}
              onClick={() => setShowPreview(false)}
            >
              重新调整
            </Button>,
            <Button 
              key="submit" 
              type="primary" 
              icon={<CheckOutlined />}
              loading={submitting}
              onClick={handleConfirmSubmit}
            >
              确认提交
            </Button>,
          ]}
        >
          <div className='preview-image-container'>
            <img 
              src={previewImage}
              className='preview-image'
              alt='预览'
              style={{ width: '100%', borderRadius: 8 }}
            />
          </div>
        </Modal>
    </div>
  )
}

export default ImageEditor
