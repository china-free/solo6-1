import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  FileImage,
  Video,
  Music,
  FileText,
  Package,
  Loader2,
} from 'lucide-react'
import { useBorrow } from '@/hooks/useBorrow'
import { api } from '@/utils/request'
import type { Material, BorrowCreateInput } from '@/types'

const typeIcons: Record<string, typeof FileImage> = {
  video: Video,
  audio: Music,
  image: FileImage,
  document: FileText,
  other: Package,
}

const typeLabels: Record<string, string> = {
  video: '视频',
  audio: '音频',
  image: '图片',
  document: '文档',
  other: '其他',
}

export default function BorrowApply() {
  const navigate = useNavigate()
  const { loading, createBorrow } = useBorrow()

  const [formData, setFormData] = useState<BorrowCreateInput>({
    materialId: '',
    purpose: '',
    projectName: '',
    expectedReturnDate: '',
  })

  const [selectedMaterial, setSelectedMaterial] = useState<Material | null>(null)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchResults, setSearchResults] = useState<Material[]>([])
  const [showDropdown, setShowDropdown] = useState(false)
  const [searching, setSearching] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const searchMaterials = async (keyword: string) => {
    if (!keyword.trim()) {
      setSearchResults([])
      return
    }

    setSearching(true)
    try {
      const data = await api.get<{ items: Material[]; total: number }>('/materials', {
        keyword,
        pageSize: 10,
      })
      setSearchResults(data.items || [])
    } catch {
      setSearchResults([])
    } finally {
      setSearching(false)
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      searchMaterials(searchKeyword)
    }, 300)
    return () => clearTimeout(timer)
  }, [searchKeyword])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectMaterial = (material: Material) => {
    setSelectedMaterial(material)
    setFormData((prev) => ({ ...prev, materialId: material.id }))
    setSearchKeyword(material.title)
    setShowDropdown(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.materialId) {
      alert('请选择素材')
      return
    }
    if (!formData.purpose.trim()) {
      alert('请填写用途')
      return
    }
    if (!formData.projectName.trim()) {
      alert('请填写项目名称')
      return
    }
    if (!formData.expectedReturnDate) {
      alert('请选择预计归还日期')
      return
    }

    try {
      await createBorrow(formData)
      alert('申请提交成功')
      navigate('/borrow')
    } catch {
      // error handled in hook
    }
  }

  const handleInputChange = (field: keyof BorrowCreateInput, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <button
          onClick={() => navigate('/borrow')}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
        >
          <ArrowLeft size={20} />
          返回列表
        </button>
      </div>

      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">发起借调申请</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm border p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              选择素材 <span className="text-red-500">*</span>
            </label>
            <div className="relative" ref={dropdownRef}>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => {
                    setSearchKeyword(e.target.value)
                    setShowDropdown(true)
                    if (selectedMaterial && e.target.value !== selectedMaterial.title) {
                      setSelectedMaterial(null)
                      setFormData((prev) => ({ ...prev, materialId: '' }))
                    }
                  }}
                  onFocus={() => setShowDropdown(true)}
                  placeholder="搜索素材名称..."
                  className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {showDropdown && (
                <div className="absolute z-10 mt-1 w-full bg-white border rounded-lg shadow-lg max-h-80 overflow-y-auto">
                  {searching ? (
                    <div className="p-4 text-center">
                      <Loader2 className="mx-auto h-5 w-5 animate-spin text-blue-600" />
                      <p className="mt-1 text-sm text-gray-500">搜索中...</p>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 text-sm">
                      {searchKeyword ? '未找到相关素材' : '请输入关键词搜索'}
                    </div>
                  ) : (
                    searchResults.map((material) => (
                      <button
                        key={material.id}
                        type="button"
                        onClick={() => handleSelectMaterial(material)}
                        className="w-full px-4 py-3 flex items-center gap-3 hover:bg-gray-50 transition-colors text-left"
                      >
                        <div className="h-10 w-14 flex-shrink-0 overflow-hidden rounded bg-gray-100 flex items-center justify-center">
                          {material.thumbnail ? (
                            <img
                              src={material.thumbnail}
                              alt={material.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            (() => {
                              const Icon = typeIcons[material.type] || Package
                              return <Icon className="h-5 w-5 text-gray-400" />
                            })()
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {material.title}
                          </p>
                          <p className="text-xs text-gray-500">
                            {typeLabels[material.type]} · {material.format}
                          </p>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {selectedMaterial && (
              <div className="mt-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start gap-3">
                  <div className="h-16 w-20 flex-shrink-0 overflow-hidden rounded bg-white flex items-center justify-center">
                    {selectedMaterial.thumbnail ? (
                      <img
                        src={selectedMaterial.thumbnail}
                        alt={selectedMaterial.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      (() => {
                        const Icon = typeIcons[selectedMaterial.type] || Package
                        return <Icon className="h-8 w-8 text-gray-400" />
                      })()
                    )}
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900">
                      {selectedMaterial.title}
                    </h4>
                    <p className="text-xs text-gray-500 mt-1">
                      {typeLabels[selectedMaterial.type]} · {selectedMaterial.format}
                      {selectedMaterial.duration && ` · ${selectedMaterial.duration}`}
                    </p>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                      {selectedMaterial.description}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              项目名称 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={formData.projectName}
              onChange={(e) => handleInputChange('projectName', e.target.value)}
              placeholder="请输入项目名称"
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              用途说明 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.purpose}
              onChange={(e) => handleInputChange('purpose', e.target.value)}
              placeholder="请详细描述素材使用用途"
              rows={4}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              预计归还日期 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={formData.expectedReturnDate}
              onChange={(e) => handleInputChange('expectedReturnDate', e.target.value)}
              className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={() => navigate('/borrow')}
              className="px-6 py-2 border rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              提交申请
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
