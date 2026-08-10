"use client"

import { useCallback, useState } from "react"
import { useDropzone } from "react-dropzone"
import {
  Upload,
  X,
  Download,
  FileText,
  Lock,
  Unlock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  KeyRound,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { formatFileSize } from "@/lib/file-utils"

export function PdfProtector() {
  const [activeTab, setActiveTab] = useState<"encrypt" | "decrypt">("encrypt")
  const [file, setFile] = useState<File | null>(null)
  const [userPassword, setUserPassword] = useState<string>("")
  const [confirmPassword, setConfirmPassword] = useState<string>("")
  const [ownerPassword, setOwnerPassword] = useState<string>("")
  const [showPassword, setShowPassword] = useState<boolean>(false)

  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [outputUrl, setOutputUrl] = useState<string | null>(null)
  const [outputFileName, setOutputFileName] = useState<string>("")
  const [outputSize, setOutputSize] = useState<number>(0)

  const onDrop = useCallback((acceptedFiles: File[], rejectedFiles: unknown[]) => {
    setError(null)
    setOutputUrl(null)

    if (rejectedFiles.length > 0 || acceptedFiles.length === 0) {
      setError("Please select a valid PDF file.")
      return
    }

    setFile(acceptedFiles[0])
  }, [])

  const handleProtect = async () => {
    if (!file || !userPassword) {
      setError("Please enter a password to protect the PDF.")
      return
    }

    if (confirmPassword && userPassword !== confirmPassword) {
      setError("Passwords do not match. Please re-type password.")
      return
    }

    setIsProcessing(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("userPassword", userPassword)
      formData.append("ownerPassword", ownerPassword || userPassword)

      const res = await fetch("/api/protect-pdf", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Failed to encrypt PDF file.")
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)

      const baseName = file.name.replace(/\.[^/.]+$/, "")
      const name = `${baseName}_protected.pdf`

      setOutputUrl(url)
      setOutputFileName(name)
      setOutputSize(blob.size)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to encrypt PDF file.")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleUnlock = async () => {
    if (!file) return

    setIsProcessing(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append("file", file)
      formData.append("password", userPassword)

      const res = await fetch("/api/unlock-pdf", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || "Incorrect password or unable to decrypt the PDF file.")
      }

      const blob = await res.blob()
      const url = URL.createObjectURL(blob)

      const baseName = file.name.replace(/\.[^/.]+$/, "")
      const name = `${baseName}_unlocked.pdf`

      setOutputUrl(url)
      setOutputFileName(name)
      setOutputSize(blob.size)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Incorrect password or failed to unlock PDF.")
    } finally {
      setIsProcessing(false)
    }
  }

  const downloadOutput = () => {
    if (!outputUrl) return
    const link = document.createElement("a")
    link.href = outputUrl
    link.download = outputFileName
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const reset = () => {
    setFile(null)
    setUserPassword("")
    setConfirmPassword("")
    setOwnerPassword("")
    setOutputUrl(null)
    setError(null)
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    disabled: isProcessing,
  })

  // Password strength checker
  const getPasswordStrength = (pw: string) => {
    if (!pw) return { label: "", color: "" }
    if (pw.length < 6) return { label: "Weak Password", color: "text-rose-500" }
    if (pw.length < 10 || !/\d/.test(pw)) return { label: "Medium Strength", color: "text-amber-500" }
    return { label: "Strong Password", color: "text-emerald-500" }
  }

  const pwdStrength = getPasswordStrength(userPassword)

  return (
    <div className="space-y-6">
      <Tabs
        value={activeTab}
        onValueChange={(val) => {
          reset()
          setActiveTab(val as "encrypt" | "decrypt")
        }}
        className="w-full max-w-md mx-auto"
      >
        <TabsList className="grid w-full grid-cols-2 h-11 p-1 bg-muted rounded-xl">
          <TabsTrigger value="encrypt" className="text-xs font-bold gap-2 rounded-lg">
            <Lock className="h-4 w-4" /> Protect PDF
          </TabsTrigger>
          <TabsTrigger value="decrypt" className="text-xs font-bold gap-2 rounded-lg">
            <Unlock className="h-4 w-4" /> Unlock PDF
          </TabsTrigger>
        </TabsList>

        <TabsContent value="encrypt" className="mt-6 space-y-6">
          {!file ? (
            <Card
              className={`border-2 border-dashed transition-all duration-300 ${
                isDragActive
                  ? "dark-glass-panel border-primary bg-primary/5 scale-[1.02] animate-pulse-glow"
                  : "dark-glass-panel border-border hover:border-primary/50 hover:bg-muted/50 dark:hover:bg-white/7"
              }`}
            >
              <CardContent className="p-0">
                <div
                  {...getRootProps()}
                  className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center p-6 text-center sm:p-8"
                >
                  <input {...getInputProps()} />
                  <div
                    className={`dark-glass-pill mb-4 rounded-full p-4 transition-all duration-300 ${
                      isDragActive ? "bg-primary/20 animate-bounce-subtle" : "bg-muted dark:bg-white/7"
                    }`}
                  >
                    <Lock className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
                  </div>
                  <p className="text-xl font-bold">
                    {isDragActive ? "Drop PDF file here" : "Select PDF Document to Lock"}
                  </p>
                  <p className="mt-1.5 text-sm text-muted-foreground font-medium">
                    Set a secure password to encrypt and password-protect your PDF file
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              <Card className="dark-glass-panel border-border/70 bg-card/85">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate text-foreground">{file.name}</p>
                      <p className="text-xs text-muted-foreground font-medium mt-0.5">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={reset} className="text-xs font-semibold">
                    Change File
                  </Button>
                </CardContent>
              </Card>

              {/* Password Controls */}
              <Card className="dark-glass-panel border-border/70 bg-card/85">
                <CardContent className="p-4 space-y-4">
                  <div className="flex items-center justify-between border-b border-border/40 pb-2">
                    <div className="flex items-center gap-2">
                      <KeyRound className="h-4 w-4 text-primary" />
                      <h3 className="font-extrabold text-sm text-foreground">Set PDF Password</h3>
                    </div>
                    {pwdStrength.label && (
                      <span className={`text-[10px] font-extrabold ${pwdStrength.color}`}>
                        {pwdStrength.label}
                      </span>
                    )}
                  </div>

                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold">Set Password</Label>
                      <div className="relative">
                        <Input
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter strong password"
                          value={userPassword}
                          onChange={(e) => {
                            setOutputUrl(null)
                            setUserPassword(e.target.value)
                          }}
                          className="pr-10 font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold">Confirm Password</Label>
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Re-type password"
                        value={confirmPassword}
                        onChange={(e) => {
                          setOutputUrl(null)
                          setConfirmPassword(e.target.value)
                        }}
                        className="font-semibold"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="space-y-4">
                <Button
                  onClick={handleProtect}
                  disabled={isProcessing || !userPassword}
                  className="w-full h-12 text-base font-extrabold shadow-lg bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 text-white hover:opacity-95 transition-opacity"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                      Encrypting & Locking PDF...
                    </>
                  ) : (
                    <>
                      <Lock className="mr-2 h-5 w-5" />
                      {outputUrl ? "Re-Encrypt & Protect PDF" : "Encrypt & Protect PDF"}
                    </>
                  )}
                </Button>

                {outputUrl && (
                  <Card className="border-emerald-500/40 bg-emerald-500/10 p-5 text-center space-y-3 animate-fade-in-up">
                    <div className="inline-flex p-2.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                      <ShieldCheck className="h-7 w-7 animate-success-pop" />
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-foreground">PDF Encrypted & Locked Successfully!</h4>
                      <p className="text-xs text-muted-foreground mt-0.5 font-medium">Size: {formatFileSize(outputSize)}</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                      <Button onClick={downloadOutput} className="w-full sm:w-auto h-11 px-6 font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                        <Download className="h-5 w-5" />
                        Download Protected PDF
                      </Button>
                      <Button variant="outline" onClick={reset} className="w-full sm:w-auto h-11 px-6 font-semibold">
                        Protect Another File
                      </Button>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="decrypt" className="mt-6 space-y-6">
          {!file ? (
            <Card
              className={`border-2 border-dashed transition-all duration-300 ${
                isDragActive
                  ? "dark-glass-panel border-primary bg-primary/5 scale-[1.02] animate-pulse-glow"
                  : "dark-glass-panel border-border hover:border-primary/50 hover:bg-muted/50 dark:hover:bg-white/7"
              }`}
            >
              <CardContent className="p-0">
                <div
                  {...getRootProps()}
                  className="flex min-h-[220px] cursor-pointer flex-col items-center justify-center p-6 text-center sm:p-8"
                >
                  <input {...getInputProps()} />
                  <div
                    className={`dark-glass-pill mb-4 rounded-full p-4 transition-all duration-300 ${
                      isDragActive ? "bg-primary/20 animate-bounce-subtle" : "bg-muted dark:bg-white/7"
                    }`}
                  >
                    <Unlock className={`h-10 w-10 transition-colors ${isDragActive ? "text-primary" : "text-primary/80"}`} />
                  </div>
                  <p className="text-xl font-bold">
                    {isDragActive ? "Drop PDF file here" : "Select Password Protected PDF"}
                  </p>
                  <p className="mt-1.5 text-sm text-muted-foreground font-medium">
                    Remove password security and unlock your encrypted PDF file
                  </p>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-6">
              <Card className="dark-glass-panel border-border/70 bg-card/85">
                <CardContent className="p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="p-2.5 rounded-xl bg-primary/10 text-primary shrink-0">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-sm truncate text-foreground">{file.name}</p>
                      <p className="text-xs text-muted-foreground font-medium mt-0.5">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={reset} className="text-xs font-semibold">
                    Change File
                  </Button>
                </CardContent>
              </Card>

              {/* Password Input for Unlock */}
              <Card className="dark-glass-panel border-border/70 bg-card/85">
                <CardContent className="p-4 space-y-3">
                  <div className="flex items-center gap-2 border-b border-border/40 pb-2">
                    <KeyRound className="h-4 w-4 text-primary" />
                    <h3 className="font-extrabold text-sm text-foreground">Enter Password to Unlock</h3>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold">PDF Password</Label>
                    <div className="relative">
                      <Input
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter PDF password"
                        value={userPassword}
                        onChange={(e) => {
                          setOutputUrl(null)
                          setUserPassword(e.target.value)
                        }}
                        className="pr-10 font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Buttons */}
              <div className="space-y-4">
                <Button
                  onClick={handleUnlock}
                  disabled={isProcessing}
                  className="w-full h-12 text-base font-extrabold shadow-lg bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 text-white hover:opacity-95 transition-opacity"
                  size="lg"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="mr-2 h-5 w-5 animate-spin" />
                      Removing Password & Unlocking...
                    </>
                  ) : (
                    <>
                      <Unlock className="mr-2 h-5 w-5" />
                      Remove Password & Unlock PDF
                    </>
                  )}
                </Button>

                {outputUrl && (
                  <Card className="border-emerald-500/40 bg-emerald-500/10 p-5 text-center space-y-3 animate-fade-in-up">
                    <div className="inline-flex p-2.5 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="h-7 w-7 animate-success-pop" />
                    </div>
                    <div>
                      <h4 className="text-base font-extrabold text-foreground">Password Removed Successfully!</h4>
                      <p className="text-xs text-muted-foreground mt-0.5 font-medium">Size: {formatFileSize(outputSize)}</p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                      <Button onClick={downloadOutput} className="w-full sm:w-auto h-11 px-6 font-bold gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                        <Download className="h-5 w-5" />
                        Download Unlocked PDF
                      </Button>
                      <Button variant="outline" onClick={reset} className="w-full sm:w-auto h-11 px-6 font-semibold">
                        Unlock Another File
                      </Button>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>

      {error && (
        <div className="rounded-xl border border-destructive/50 bg-destructive/10 p-4 text-sm text-destructive font-medium flex items-center gap-2 max-w-md mx-auto">
          <AlertCircle className="h-4.5 w-4.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  )
}