import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Save,
  X,
  Upload,
  Plus,
  Video,
  Music,
  Image,
  FileText,
  Package,
} from 'lucide-react'
import { useMaterials } from '@/hooks/useMaterials'
import { cn } from '@/lib/utils'
import type { MaterialType, MaterialCreateInput } from '../../types'

const typeOptions: { value: MaterialType; label: string; icon: React.ReactNode }[] = [
  { value: 'video', label: '视频', icon: <Video className="w-5 h-5" /> },
  { value: 'audio', label: '音频', icon: <Music className="w-5 h-5" /> },
  { value: 'image', label: '图片', icon: <Image className="w-5 h-5" /> },
  { value: 'document', label: '文档', icon: <FileText className="w-5 h-5" /> },
  { value: 'other', label: '其他', icon: <Package className="w-5 h-5" /> },
]

export default function MaterialNew() {
  const navigate = useNavigate()
  const { create, loading } = useMaterials()

  const [formData, setFormData] = useState<MaterialCreateInput>({
    title: '',
    description: '',
    type: 'video',
    format: '',
    duration: '',
    resolution: '',
    fileSize: 0,
    tags: [],
    usageRestriction: '',
  })

  const [tagInput, setTagInput] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'fileSize' ? Number(value) : value,
    }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const handleTypeSelect = (type: MaterialType) => {
    setFormData((prev) => ({ ...prev, type }))
  }

  const handleAddTag = () => {
    const tag = tagInput.trim()
    if (tag && !formData.tags.includes(tag)) {
      setFormData((prev) => ({
        ...prev,
        tags: [...prev.tags, tag],
      }))
      setTagInput('')
    }
  }

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((tag) => tag !== tagToRemove),
    }))
  }

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!formData.title.trim()) {
      newErrors.title = '请输入素材标题'
    }
    if (!formData.type) {
      newErrors.type = '请选择素材类型'
    }
    if (!formData.format.trim()) {
      newErrors.format = '请输入文件格式'
    }
    if (!formData.fileSize || formData.fileSize <= 0) {
      newErrors.fileSize = '请输入有效的文件大小'
    }
    if (!formData.usageRestriction.trim()) {
      newErrors.usageRestriction = '请输入使用限制说明'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validate()) {
      return
    }

    try {
      const material = await create(formData)
      navigate(`/materials/${material.id}`)
    } catch (err) {
      console.error('创建素材失败:', err)
    }
  }

  const handleCancel = () => {
    navigate('/materials')
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">新增素材</h1>
            <p className="text-gray-500 text-sm mt-0.5">上传新的素材资源</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCancel}
            className="px-4 py-2 border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Save className="w-4 h-4" />
            {loading ? '保存中...' : '保存'}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">基本信息</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    素材标题 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="请输入素材标题"
                    className={cn(
                      'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                      errors.title ? 'border-red-500' : 'border-gray-200'
                    )}
                  />
                  {errors.title && (
                    <p className="text-red-500 text-sm mt-1">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    素材描述
                  </label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    placeholder="请输入素材描述"
                    rows={4}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    素材类型 <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-5 gap-3">
                    {typeOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => handleTypeSelect(option.value)}
                        className={cn(
                          'flex flex-col items-center gap-2 p-4 border rounded-lg transition-colors',
                          formData.type === option.value
                            ? 'border-blue-500 bg-blue-50 text-blue-600'
                            : 'border-gray-200 hover:border-gray-300 text-gray-600'
                        )}
                      >
                        {option.icon}
                        <span className="text-sm font-medium">{option.label}</span>
                      </button>
                    ))}
                  </div>
                  {errors.type && (
                    <p className="text-red-500 text-sm mt-1">{errors.type}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      文件格式 <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="format"
                      value={formData.format}
                      onChange={handleInputChange}
                      placeholder="如: MP4, MP3, PNG, PDF"
                      className={cn(
                        'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                        errors.format ? 'border-red-500' : 'border-gray-200'
                      )}
                    />
                    {errors.format && (
                      <p className="text-red-500 text-sm mt-1">{errors.format}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      文件大小 (KB) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="fileSize"
                      value={formData.fileSize || ''}
                      onChange={handleInputChange}
                      placeholder="请输入文件大小"
                      className={cn(
                        'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                        errors.fileSize ? 'border-red-500' : 'border-gray-200'
                      )}
                    />
                    {errors.fileSize && (
                      <p className="text-red-500 text-sm mt-1">{errors.fileSize}</p>
                    )}
                  </div>
                </div>

                {(formData.type === 'video' || formData.type === 'audio') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      时长
                    </label>
                    <input
                      type="text"
                      name="duration"
                      value={formData.duration || ''}
                      onChange={handleInputChange}
                      placeholder="如: 00:05:30"
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                )}

                {(formData.type === 'video' || formData.type === 'image') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      分辨率
                    </label>
                    <input
                      type="text"
                      name="resolution"
                      value={formData.resolution || ''}
                      onChange={handleInputChange}
                      placeholder="如: 1920x1080"
                      className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">标签</h2>
              <div className="flex gap-2 mb-3">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                  placeholder="输入标签后按回车添加"
                  className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={handleAddTag}
                  className="flex items-center gap-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  添加
                </button>
              </div>
              {formData.tags.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {formData.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-blue-50 text-blue-600 rounded-full text-sm"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        className="hover:text-blue-800 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                使用限制 <span className="text-red-500">*</span>
              </h2>
              <textarea
                name="usageRestriction"
                value={formData.usageRestriction}
                onChange={handleInputChange}
                placeholder="请输入素材的使用限制说明，如使用范围、授权方式等"
                rows={3}
                className={cn(
                  'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none',
                  errors.usageRestriction ? 'border-red-500' : 'border-gray-200'
                )}
              />
              {errors.usageRestriction && (
                <p className="text-red-500 text-sm mt-1">{errors.usageRestriction}</p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">文件上传</h2>
              <div className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center hover:border-blue-400 transition-colors cursor-pointer">
                <Upload className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                <p className="text-gray-600 font-medium">点击或拖拽文件到此处</p>
                <p className="text-gray-400 text-sm mt-1">支持多种文件格式</p>
              </div>
              <p className="text-xs text-gray-400 mt-3">
                提示：当前为演示版本，文件上传功能需后端配合实现
              </p>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">操作提示</h2>
              <div className="space-y-3 text-sm text-gray-600">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <p>带 <span className="text-red-500">*</span> 的字段为必填项</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <p>素材创建后，可在详情页中查看和管理</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <p>使用限制用于描述素材的授权范围和注意事项</p>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                  <p>标签便于后续搜索和分类管理</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
