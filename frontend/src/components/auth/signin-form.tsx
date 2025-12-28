import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator, 
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {z} from "zod";
import {useForm} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod"; 
import { userAuthStore } from "@/store/useAuthStore"
import { useNavigate } from "react-router"

const SignInSchema = z.object({
  username: z.string().min(1, "Tên đăng nhập không được để trống"),
  password: z.string().min(6, "Mật khẩu phải có ít nhất 6 ký tự"),
});
type SignInFormValues = z.infer<typeof SignInSchema>;
export function SignInForm({ className,
  ...props
}: React.ComponentProps<"div">) {
    const { signIn } = userAuthStore();
    const navigate = useNavigate();
    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<SignInFormValues>({
        resolver: zodResolver(SignInSchema)
      }); 
      const onSubmit = () => async (data: SignInFormValues) => {
    // gọi backend API để đăng nhập người dùng
    const { username, password } = data;
    await signIn(username, password); 
    navigate("/");
  }
       return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden p-0 border-border">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form className="p-6 md:p-8" onSubmit={handleSubmit(onSubmit())}>
            <FieldGroup>
              <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-2xl font-bold">Chào mừng bạn quay lại</h1>
                <p className="text-muted-foreground text-balance text-sm">
                  Hãy đăng nhập để bắt đầu sử dụng Moji.
                </p>
              </div>
             
              <Field>
                <FieldLabel htmlFor="username">Tên đăng nhập</FieldLabel>
                <Input
                  id="username"
                  type="text"
                  placeholder="moji"
                  {...register("username")}
                />
                {errors.username && <p className="text-destructive text-sm">{errors.username.message}</p>}
              </Field>
              <Field>
                <div className="flex items-center">
                  <FieldLabel htmlFor="password">Mật Khẩu</FieldLabel>
                  <a
                    href="#"
                    className="ml-auto text-sm underline-offset-2 hover:underline"
                  >
                    Forgot your password?
                  </a>
                </div>
                <Input id="password" type="password" {...register("password")} />
                {errors.password && <p className="text-destructive text-sm">{errors.password.message}</p>}
              </Field>
              <Field>
                <Button type="submit" className="w-full" disabled={isSubmitting}>Đăng Nhập</Button>
              </Field>
              <FieldSeparator className="*:data-[slot=field-separator-content]:bg-card">
                Or continue with
              </FieldSeparator>
              <FieldDescription className="text-center">
                Bạn chưa có tài khoản?{" "}
                <a
                  href="/signup"
                    className="text-primary underline-offset-4 hover:underline"
                >
                  Đăng ký
                </a>
              </FieldDescription>
            </FieldGroup>
          </form>
          <div className="bg-muted relative hidden md:block">
            <img
              src="../../public/placeholderSignUp.png"
              alt="Image"
              className="absolute top-1/2 -translate-y-1/2 object-cover"
            />
          </div>
        </CardContent>
      </Card>
      <div className="text-center text-xs text-balance *:[a]:hover:text-primary text-muted-foreground *:[a]:underline *a:[a]:underline-offset-4">
      Bằng cách tiếp tục bạn đồng ý với <a href="/terms">Điều khoản dịch vụ</a> và <a href="/privacy">Chính sách bảo mật</a> của chúng tôi.
      </div>
    </div>
  )
}