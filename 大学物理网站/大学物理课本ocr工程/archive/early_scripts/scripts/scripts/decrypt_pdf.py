"""decrypt_pdf.py - 移除 PDF 密码保护(仅限你自己拥有的文件)

用法:
    python decrypt_pdf.py input.pdf output.pdf
    python decrypt_pdf.py input.pdf output.pdf --password "mypass"

需要: pip install pikepdf
"""

import sys
import pikepdf


def decrypt(input_path: str, output_path: str, password: str = ""):
    """尝试用密码(或空密码)打开并另存为无密码 PDF"""
    try:
        with pikepdf.open(input_path, password=password) as pdf:
            pdf.save(output_path)
        print(f"解密成功: {output_path}")
    except pikepdf.PasswordError:
        print(f"密码错误,尝试其他密码。当前尝试: '{password}'")
        raise
    except Exception as e:
        print(f"解密失败: {e}")
        raise


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("用法: python decrypt_pdf.py input.pdf output.pdf [--password xxx]")
        sys.exit(1)

    in_file = sys.argv[1]
    out_file = sys.argv[2]
    pwd = ""

    if "--password" in sys.argv:
        idx = sys.argv.index("--password")
        pwd = sys.argv[idx + 1]

    # 尝试常见密码列表
    passwords_to_try = [pwd] if pwd else ["", "libgen", "li"]
    for pw in passwords_to_try:
        try:
            decrypt(in_file, out_file, password=pw)
            break
        except pikepdf.PasswordError:
            continue
    else:
        print("所有密码均失败。请用 --password 指定正确密码。")
        sys.exit(1)
